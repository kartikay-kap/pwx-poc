import type { AstroGlobal } from "astro";
import { getRequiredURIFromURL } from "~/utils/getRequiredURI";
import {
  fetchCategoryBrandData,
  fetchCategoryListFromStoryblok,
  fetchCategoryMetaByslug,
  fetchCategoryTrees,
  fetchProductListData,
  fetchPromotionProducts,
  parsePLPDataFormat,
} from "~/utils/storyblok/fetchExternalClientAPI";
import { findAttributeWithSlug } from "~/assets/js/utils/functions/slugFunctions";
import type { FacetValue } from "~/types/facet";
import { formatSortOptions, type SortOption } from "~/assets/js/utils/functions/formatOptions";
import { getActiveFacetDetails, getActiveValueFacet } from "~/assets/js/utils/functions/formatActiveValueFacet";

type BrandData = {
  docCount: number;
  name: string;
  nodeId: number;
  children: [];
};

type ProductsList = {
  abstractName: string;
  id: number;
  price: number;
  abstractSku: string;
  categories: string;
  category2: string;
  category3: string;
  quantity: number;
  index: number;
};

export async function getPDPInitialData(astro: AstroGlobal, contentRegion: string, featuredProduct?: string) {
  // data to directly add to filter alpine
  const pushData = {
    currentCategory: "",
    current_category_id: "",
    current_brand_id: "",
    current_brand_slug: "",
    currentIPPLabel: "",
    currentIPPValue: "",
    currentSortValue: "name_asc",
    current_brand_name: "",
    searchQuery: "",
    categories: [],
    brands: {} as BrandData,
    storyblokCategories: [],
    storyblokFeaturedCategories: [],
    currentPage: 1,
    totalProducts: 0,
    totalPages: 1,
    active_value_facet: {} as FacetValue,
    active_facet_details: {} as any,
    runBrandFetch: false,
    products_list: [] as ProductsList[],
    sortOptions: [] as SortOption[],
    itemsPerPageOptions: [],
    currentSortLabel: "",
    is_brand_multiValued: false,
    is_category_multiValued: false,
    product_category_metadata: [],
    currentCategoryPageBannerImage: {},
    currentCategoryPageMobileBannerImage: {},
    currentCategoryParentCategoryKey: "",
    categoryNodes: [] as any[],
    currentPathname: "",
  };

  // first fetch category
  const categoryNodesAPI = await fetchCategoryTrees();

  if (categoryNodesAPI?.data?.[0]?.attributes?.categoryNodesStorage) {
    pushData.categoryNodes.push(...categoryNodesAPI?.data?.[0]?.attributes?.categoryNodesStorage);
  }

  // todo this logic needs to exist inside of product listing block
  const url = astro.request.url;
  const currentURL = new URL(url);
  const urlParams = currentURL.searchParams;
  pushData.currentPathname = currentURL.pathname;

  const actualPathname = pushData.currentPathname
    ?.split("/")
    .filter((item: string) => item !== "")
    .join("/");

  // console.log(actualPathname.includes("brand"));
  if (actualPathname.includes("brand") && actualPathname.includes("shop")) {
    pushData.current_brand_slug = getRequiredURIFromURL(5, url);
  }
  if (!actualPathname.includes("brand") && actualPathname.includes("shop")) {
    pushData.currentCategory = getRequiredURIFromURL(4, url);
  }

  pushData.currentIPPValue = urlParams.get("ipp") || "";
  pushData.currentSortValue = urlParams.get("sort") || "name_asc";
  pushData.current_brand_name = urlParams.get("brand") || "";
  pushData.searchQuery = urlParams.get("q") || "";

  const promises: any[] = [];

  if (actualPathname === "shop" || actualPathname === `${contentRegion}/shop`) {
    promises.push(fetchCategoriesFromStoryblok() as any);
  }

  if (
    pushData.currentPathname !== "/shop/" &&
    pushData.currentPathname !== "/shop" &&
    pushData.currentPathname !== "/search"
  ) {
    promises.push(fetchCategoryMetaDataBySlug() as any);
  }

  async function fetchFeaturedProductData(featuredProduct: string) {
    try {
      const isPromotionEndpoint = `/catalog-search?skus[]=${featuredProduct}&`;
      const params = new URLSearchParams();
      const fetchedPopularProducts = await fetchPromotionProducts(isPromotionEndpoint, params);
      const parsedProducts = parsePLPDataFormat(fetchedPopularProducts);
      parsedProducts.forEach((product) => {
        product.isFeatured = true;
      });
      return parsedProducts;
    } catch (error) {
      console.error("Error fetching featured product:", error);
      return [];
    }
  }

  async function validateAndFetchData() {
    try {
      if (featuredProduct) {
        promises.push(fetchFeaturedProductData(featuredProduct));
      }
      promises.unshift(fetchCategoryAndBrand());
      const results = await Promise.all(promises);
      const featuredProducts = featuredProduct ? results[results.length - 1] : [];

      if (
        pushData.currentCategory !== "" &&
        pushData.currentCategory !== "shop" &&
        !pushData.currentCategory.includes("search")
      ) {
        const categoryMetaData: any = results[1];
        pushData.current_category_id = categoryMetaData?.data?.id ? categoryMetaData?.data?.id.toString() : "";
      }

      // Map the selected brand from the URL (if exists)
      if (pushData.current_brand_slug) {
        const brand: any = pushData.brands.children.find((b: any) => b.slug === pushData.current_brand_slug);
        if (brand) {
          pushData.current_brand_id = brand.nodeId;
        }
      }

      await fetchProductList();

      if (featuredProducts.length > 0) {
        pushData.products_list = pushData.products_list.filter(
          (product) => !featuredProducts.find((fp) => fp?.abstractSku === product?.id),
        );
        pushData.products_list.splice(5, 0, ...featuredProducts);
      }

      return true;
    } catch (error) {
      console.error("Failed to fetch data:", error);
      return false;
    }
  }

  const isValid = await validateAndFetchData();

  if (isValid) {
    return pushData;
  }
  return null;

  async function fetchCategoryAndBrand() {
    try {
      const data = await fetchCategoryBrandData(pushData.searchQuery);
      if (!data || data.error) {
        throw new Error(data?.message || "Unknown error fetching category and brand data");
      }
      if (data?.data[0]) {
        const brandNodeId = data?.data[0]?.attributes.categoryTreeFilter.filter(
          (item: { name: string }) => item.name.trim() === "Brand",
        )[0]?.nodeId;

        const categoryNodeId = data?.data[0]?.attributes.categoryTreeFilter.filter(
          (item: { name: string }) => item.name.trim() === "Category",
        )[0]?.nodeId;
        pushData.categories = findAttributeWithSlug(data, categoryNodeId, pushData.categoryNodes) || [];
        pushData.brands = findAttributeWithSlug(data, brandNodeId, pushData.categoryNodes) || [];
        return [pushData.categories, pushData.brands];
      }
    } catch (error) {
      throw new Error("Failed to fetch category and brand data:");
    }
  }

  async function fetchCategoryMetaDataBySlug() {
    try {
      let slug = "";
      if (pushData.currentCategory !== "brand" && pushData.currentCategory !== "") {
        slug = pushData.currentCategory;
      } else if (pushData.current_brand_slug !== "") {
        slug = pushData.current_brand_slug;
      }
      const metaData = await fetchCategoryMetaByslug(slug);

      if (!metaData.error) {
        pushData.product_category_metadata = metaData.data.attributes || [];

        if (pushData.product_category_metadata && !pushData.currentPathname.includes("brand")) {
          const categoryDataFromSB: any = await fetchCategoriesFromStoryblok();
          const totalCategories = categoryDataFromSB[0];
          const currentCategoryMetadataTitle = metaData.data.attributes.categoryKey;
          pushData.currentCategoryParentCategoryKey = metaData?.data?.attributes?.parents[0]?.categoryKey;
          pushData.currentCategoryPageBannerImage =
            totalCategories.find(
              (category: any) =>
                category.slug.trim().toLowerCase() === currentCategoryMetadataTitle.trim().toLowerCase(),
            )?.content?.large_image || {};
          pushData.currentCategoryPageMobileBannerImage =
            totalCategories.find(
              (category: any) =>
                category.slug.trim().toLowerCase() === currentCategoryMetadataTitle.trim().toLowerCase(),
            )?.content?.mobile_image ||
            totalCategories.find(
              (category: any) =>
                category.slug.trim().toLowerCase() === currentCategoryMetadataTitle.trim().toLowerCase(),
            )?.content?.large_image ||
            {};
        }

        return metaData;
      } else {
        console.error("Failed to fetch category meta data:", metaData.message);
        return null;
      }
    } catch (error) {
      console.error("Failed to fetch category metadata:", error);
      return null;
    }
  }

  async function fetchCategoriesFromStoryblok() {
    try {
      const response = await fetchCategoryListFromStoryblok(contentRegion);
      if (response?.data?.stories) {
        pushData.storyblokCategories = response?.data?.stories;
        pushData.storyblokFeaturedCategories = response?.data?.stories?.filter((story: any) => {
          return story?.content?.is_featured === true;
        });
      }

      return [pushData.storyblokCategories, pushData.storyblokFeaturedCategories];
    } catch (error) {
      throw new Error("Failed to fetch categories from story blok");
    }
  }

  async function fetchProductList() {
    try {
      const params = new URLSearchParams({
        include: "abstract-products",
      });

      if (pushData.searchQuery) {
        params.append("q", pushData.searchQuery);
      }
      if (pushData.current_brand_id) {
        params.append("brand", pushData.current_brand_id);
      }
      if (pushData.current_category_id !== "" && pushData.currentCategory !== "brand") {
        params.append("category", pushData.current_category_id);
      }
      if (pushData.currentIPPValue) {
        params.append("ipp", pushData.currentIPPValue);
      }
      if (pushData.currentSortValue) {
        params.append("sort", pushData.currentSortValue);
      }
      if (pushData.currentPage) {
        params.append("page", pushData.currentPage.toString());
      }

      const productListData = await fetchProductListData(params);

      if (productListData.data) {
        const brandNodeId = productListData?.data[0]?.attributes.categoryTreeFilter.filter(
          (item) => item.name.trim() === "Brand",
        )[0]?.nodeId;

        const categoryNodeId = productListData?.data[0]?.attributes.categoryTreeFilter.filter(
          (item) => item.name.trim() === "Category",
        )[0]?.nodeId;

        if (
          !pushData.runBrandFetch &&
          pushData.current_category_id !== "No Category" &&
          pushData.currentCategory !== "" &&
          pushData.currentCategory !== "shop" &&
          pushData.currentCategory !== "brand" &&
          !pushData.currentCategory.includes("search")
        ) {
          pushData.brands = findAttributeWithSlug(productListData, brandNodeId, pushData.categoryNodes) || [];
          pushData.runBrandFetch = true;
        }

        if (
          (pushData.current_brand_id !== "" && pushData.currentCategory === "") ||
          pushData.currentCategory === "shop" ||
          pushData.currentCategory === "brand" ||
          pushData.currentCategory.includes("search")
        ) {
          pushData.categories = findAttributeWithSlug(productListData, categoryNodeId, pushData.categoryNodes) || [];
        }

        const parsedProducts: any = parsePLPDataFormat(productListData);
        pushData.products_list = parsedProducts;

        pushData.totalProducts = productListData.data[0]?.attributes.pagination.numFound || 0;
        pushData.currentPage = productListData.data[0]?.attributes.pagination.currentPage || 1;
        pushData.totalPages = productListData.data[0]?.attributes.pagination.maxPage || 1;

        // pushData.$dispatch("update-total-products", pushData.totalProducts);

        // Items per page
        pushData.currentIPPLabel = productListData.data[0]?.attributes.pagination.currentItemsPerPage;
        pushData.currentIPPValue = productListData.data[0]?.attributes.pagination.currentItemsPerPage;

        // Process value facets
        if (pushData.current_brand_id) {
          pushData.active_value_facet = getActiveValueFacet(productListData.data[0]?.attributes.valueFacets, "brand");
        }
        if (pushData.active_value_facet && pushData.brands?.children?.length > 0) {
          const details: any = getActiveFacetDetails(
            pushData.brands?.children,
            pushData.active_value_facet?.activeValue,
          );

          if (details) {
            pushData.active_facet_details = details[0];
          }
        }

        // Items per page options
        pushData.itemsPerPageOptions =
          productListData.data[0]?.attributes.pagination.config.validItemsPerPageOptions.map((option: number) => ({
            value: option.toString(),
            label: option.toString(),
          })) || [];

        // Sort options
        pushData.sortOptions = formatSortOptions(productListData.data[0]?.attributes.sort);

        pushData.currentSortLabel =
          pushData.sortOptions.find(
            (option: any) => option.value === productListData.data[0]?.attributes.sort.currentSortParam,
          )?.label || pushData.sortOptions[0].label;
        pushData.currentSortValue =
          pushData.sortOptions.find(
            (option: any) => option.value === productListData.data[0]?.attributes.sort.currentSortParam,
          )?.value || pushData.sortOptions[0].value;

        // Determine if category and brand are multi-valued
        pushData.is_brand_multiValued =
          productListData.data[0]?.attributes.valueFacets[0].config.isMultiValued || false;
        pushData.is_category_multiValued =
          productListData.data[0]?.attributes.valueFacets[1].config.isMultiValued || false;
      }
    } catch (error) {
      throw new Error("Failed to fetch product list:");
    }
  }
}
