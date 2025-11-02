import type { Alpine } from "alpinejs";
import {
  fetchCategoryBrandData,
  fetchCategoryListFromStoryblok,
  fetchCategoryMetaByslug,
  fetchProductListData,
  parsePLPDataFormat,
} from "~/utils/storyblok/fetchExternalClientAPI";
import { getActiveFacetDetails, getActiveValueFacet } from "../utils/functions/formatActiveValueFacet";
import type { FacetValue } from "~/types/facet";
import type { SortOption } from "../utils/functions/formatOptions";
import { formatSortOptions } from "../utils/functions/formatOptions";
import { findAttributeWithSlug } from "../utils/functions/slugFunctions";

type Config = { open: boolean; configData: any };

let contentRegion = import.meta.env.CONTENT_REGION;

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

export function filter(config: Config, Alpine: Alpine) {
  return {
    categories: [],
    storyblokCategories: [],
    storyblokFeaturedCategories: [],
    combinedCategories: [],
    brands: <BrandData>{},
    runBrandFetch: false,
    products_list: [] as ProductsList[],
    product_category_metadata: [],
    current_category_id: "",
    currentCategory: "",
    currentBrand: "",
    current_brand_id: "",
    current_brand_name: "",
    current_brand_slug: "",
    sortOptions: [] as SortOption[],
    showSortDropdown: false,
    showOptionDropdown: false,
    error: "",
    categoryNodes: [],
    currentPathname: "",

    //pagination
    searchQuery: "",
    searchedPagesLength: 1,
    totalPages: 1,
    itemsPerPageOptions: [],
    totalProducts: 0,
    currentPage: 1,

    //this is for loading state during fetching data
    is_loading: false,

    //this is for loading state during applying filters
    applyingFilter: false,

    //active value facet
    active_value_facet: {} as FacetValue,
    active_facet_details: {} as any,

    //select products by sorting
    currentSortLabel: "",
    currentSortValue: "",

    //items per page option
    currentIPPLabel: "10",
    currentIPPValue: "",

    //is multiValued for category and brand
    is_brand_multiValued: false,
    is_category_multiValued: false,

    //form data
    formData: {} as any,

    //category large image from sb
    currentCategoryPageBannerImage: {},
    currentCategoryPageMobileBannerImage: {},

    currentCategoryParentCategoryKey: "",

    async init() {
      this.configValueMapper(config.configData);

      this.$dispatch("update-total-products", this.totalProducts);

      this.triggerViewPLPDataLayer("view_item_list");
    },

    configValueMapper(config: any) {
      Object.keys(config).forEach((key) => {
        if (key in this) {
          this[key] = config[key];
        }
      });
    },

    async triggerViewPLPDataLayer(event: string) {
      function getClosestHeadingText() {
        const heading: any = document.querySelector("h1, h2");
        return heading ? heading.textContent.trim() : "All Products";
      }

      const currentPool = this.$store.currentPool.currentPoolData;

      const items = this.products_list.map((product, index) => ({
        item_name: product?.abstractName,
        item_id: product?.id,
        price: product?.price || "",
        item_brand: product?.brandName || "",
        item_category: product?.categories,
        item_category2: product?.category2,
        item_category3: product?.category3,
        quantity: product?.quantity || 1,
        index: index + 1,
      }));

      const datalayerObject = {
        store_id: currentPool?.id || "",
        store_name: currentPool?.name || "",
        franchise_id: currentPool?.id || "",
        franchise_name: currentPool?.name || "",
        ecommerce: { item_list_name: getClosestHeadingText(), items: items },
      };

      await this.$store.datalayer.datalayerPage(event, datalayerObject);
    },
    get reCalculatePaginationButtons() {
      const pages = [];

      if (this.totalPages < 5) {
        for (let i = 1; i <= this.totalPages; i++) {
          pages.push(i);
        }
        return pages;
      }

      // Always show first page
      pages.push(1);

      if (this.currentPage <= 3) {
        pages.push(2, 3, 4);
        if (this.totalPages > 5) pages.push("...");
      } else if (this.currentPage >= this.totalPages - 2) {
        pages.push("...");
        pages.push(this.totalPages - 3, this.totalPages - 2, this.totalPages - 1);
      } else {
        pages.push("...");
        pages.push(this.currentPage - 1, this.currentPage, this.currentPage + 1);
        pages.push("...");
      }
      if (this.totalPages > 1) {
        pages.push(this.totalPages);
      }

      return pages; // Remove any duplicates
    },
    async fetchCategoryAndBrand() {
      try {
        const data = await fetchCategoryBrandData(this.searchQuery);
        if (!data || data.error) {
          throw new Error(data?.message || "Unknown error fetching category and brand data");
        }
        if (data?.data[0]) {
          const brandNodeId = data?.data[0]?.attributes.categoryTreeFilter.filter(
            (item) => item.name.trim() === "Brand",
          )[0]?.nodeId;

          const categoryNodeId = data?.data[0]?.attributes.categoryTreeFilter.filter(
            (item) => item.name.trim() === "Category",
          )[0]?.nodeId;
          this.categories = findAttributeWithSlug(data, categoryNodeId, this.categoryNodes) || [];
          this.brands = findAttributeWithSlug(data, brandNodeId, this.categoryNodes) || [];
          return [this.categories, this.brands];
        }
      } catch (error) {
        console.error("Failed to fetch category and brand data:", error);
        return null;
      }
    },

    async fetchCategoriesFromStoryblok() {
      try {
        const response = await fetchCategoryListFromStoryblok(contentRegion);
        if (response?.data?.stories) {
          this.storyblokCategories = response?.data?.stories;
          this.storyblokFeaturedCategories = response?.data?.stories?.filter((story: any) => {
            return story?.content?.is_featured === true;
          });
        }
        return [this.storyblokCategories, this.storyblokFeaturedCategories];
      } catch (error) {
        console.error("Failed to fetch categories from story blok");
      }
    },

    async fetchProductList() {
      try {
        this.applyingFilter = true;
        const params = new URLSearchParams({
          include: "abstract-products",
        });

        if (this.searchQuery) {
          params.append("q", this.searchQuery);
        }
        if (this.current_brand_id) {
          params.append("brand", this.current_brand_id);
        }
        if (this.current_category_id && this.currentCategory !== "brand") {
          params.append("category", this.current_category_id);
        }
        if (this.currentIPPValue) {
          params.append("ipp", this.currentIPPValue);
        }
        if (this.currentSortValue) {
          params.append("sort", this.currentSortValue);
        }
        if (this.currentPage) {
          params.append("page", this.currentPage.toString());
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
            !this.runBrandFetch &&
            this.current_category_id !== "No Category" &&
            this.currentCategory !== "" &&
            this.currentCategory !== "shop" &&
            this.currentCategory !== "brand" &&
            !this.currentCategory.includes("search")
          ) {
            this.brands = findAttributeWithSlug(productListData, brandNodeId, this.categoryNodes) || [];
            this.runBrandFetch = true;
          }

          if (
            (this.current_brand_id !== "" && this.currentCategory === "") ||
            this.currentCategory === "shop" ||
            this.currentCategory === "brand" ||
            this.currentCategory.includes("search")
          ) {
            this.categories = findAttributeWithSlug(productListData, categoryNodeId, this.categoryNodes) || [];
          }

          const parsedProducts: any = parsePLPDataFormat(productListData);
          this.products_list = parsedProducts;

          // this.products_list = productListData.data[0]?.attributes.abstractProducts || [];
          this.totalProducts = productListData.data[0]?.attributes.pagination.numFound || 0;
          this.currentPage = productListData.data[0]?.attributes.pagination.currentPage || 1;
          this.totalPages = productListData.data[0]?.attributes.pagination.maxPage || 1;

          this.$dispatch("update-total-products", this.totalProducts);

          // Items per page
          this.currentIPPLabel = productListData.data[0]?.attributes.pagination.currentItemsPerPage;
          this.currentIPPValue = productListData.data[0]?.attributes.pagination.currentItemsPerPage;

          // Process value facets
          if (this.current_brand_id) {
            this.active_value_facet = getActiveValueFacet(productListData.data[0]?.attributes.valueFacets, "brand");
          }
          if (this.active_value_facet && this.brands?.children?.length > 0) {
            const details: any = getActiveFacetDetails(this.brands?.children, this.active_value_facet?.activeValue);

            if (details) {
              this.active_facet_details = details[0];
            }
          }

          // Items per page options
          this.itemsPerPageOptions =
            productListData.data[0]?.attributes.pagination.config.validItemsPerPageOptions.map((option: number) => ({
              value: option.toString(),
              label: option.toString(),
            })) || [];

          // Sort options
          this.sortOptions = formatSortOptions(productListData.data[0]?.attributes.sort);

          this.currentSortLabel =
            this.sortOptions.find(
              (option: any) => option.value === productListData.data[0]?.attributes.sort.currentSortParam,
            )?.label || this.sortOptions[0].label;
          this.currentSortValue =
            this.sortOptions.find(
              (option: any) => option.value === productListData.data[0]?.attributes.sort.currentSortParam,
            )?.value || this.sortOptions[0].value;

          // Determine if category and brand are multi-valued
          this.is_brand_multiValued = productListData.data[0]?.attributes.valueFacets[0].config.isMultiValued || false;
          this.is_category_multiValued =
            productListData.data[0]?.attributes.valueFacets[1].config.isMultiValued || false;
        }
      } catch (error) {
        console.error("Failed to fetch product list:", error);
      } finally {
        this.applyingFilter = false;
      }
    },

    get productCategoryInOrder() {
      if (this.categories?.children) {
        return this.categories?.children?.sort((a, b) => a.name.localeCompare(b.name)) || [];
      }
    },

    get productBrandInOrder() {
      if (this.brands?.children) {
        return this.brands?.children?.sort((a, b) => a.name.localeCompare(b.name)) || [];
      }
    },

    getBrandSlug(brandName: string) {
      if (brandName === "Poolwerx") {
        return "poolwerx-brand";
      }
      return brandName.toLowerCase().replace(/\s+/g, "-");
    },

    async fetchCategoryMetaDataBySlug() {
      try {
        let slug = "";
        if (this.currentCategory !== "brand" && this.currentCategory !== "") {
          slug = this.currentCategory;
        } else if (this.current_brand_slug !== "") {
          slug = this.current_brand_slug;
        }
        const metaData = await fetchCategoryMetaByslug(slug);

        if (!metaData.error) {
          this.product_category_metadata = metaData.data.attributes || [];

          if (this.product_category_metadata && !this.currentPathname.includes("brand")) {
            const categoryDataFromSB: any = await this.fetchCategoriesFromStoryblok();
            const totalCategories = categoryDataFromSB[0];
            const currentCategoryMetadataTitle = metaData.data.attributes.categoryKey;
            this.currentCategoryParentCategoryKey = metaData?.data?.attributes?.parents[0]?.categoryKey;
            this.currentCategoryPageBannerImage =
              totalCategories.find(
                (category: any) =>
                  category.slug.trim().toLowerCase() === currentCategoryMetadataTitle.trim().toLowerCase(),
              )?.content?.large_image || {};
            this.currentCategoryPageMobileBannerImage =
              totalCategories.find(
                (category: any) =>
                  category.slug.trim().toLowerCase() === currentCategoryMetadataTitle.trim().toLowerCase(),
              )?.content?.mobile_image || {};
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
    },

    //reset filters
    resetRadioBrandFilters() {
      const currentFullURL = window.location.href;
      const url = new URL(currentFullURL);
      this.current_brand_id = "";
      this.active_value_facet = {} as FacetValue;
      this.active_facet_details = {};
      const pathnameParts = url.pathname.split("/");
      const brandIndex = pathnameParts.indexOf("brand");
      if (brandIndex !== -1) {
        pathnameParts.splice(brandIndex);
      }
      url.pathname = pathnameParts.join("/");
      if (!url.pathname.endsWith("/")) {
        url.pathname += "/";
      }

      window.history.replaceState({}, "", url.toString());
      if (this.currentPathname.includes("brand") && this.currentPathname.includes("shop")) {
        window.location.href = "/shop/";
      }
      if (
        (this.current_brand_id === "" && this.currentCategory === "") ||
        this.currentCategory === "shop" ||
        this.currentCategory === "brand" ||
        this.currentCategory.includes("search")
      ) {
        this.fetchCategoryAndBrand();
      }
      this.fetchProductList();
      if (this.currentCategory !== "brand" && !this.currentPathname.includes("brand") && this.currentCategory !== "") {
        history.pushState({}, "", `/shop/${this.currentCategory}/`);
      } else {
        history.pushState({}, "", `/shop/`);
      }
    },

    //pagination
    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.changePage(this.currentPage + 1);
      }
    },
    prevPage() {
      if (this.currentPage > 1) {
        this.changePage(this.currentPage - 1);
      }
    },
    async changePage(page: number) {
      if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
        this.currentPage = page;
        await this.fetchProductList();
        this.triggerViewPLPDataLayer("view_item_list");
      }
    },

    isBrandSelected(selectedBrand: string) {
      if (this.brands?.children?.length > 0) {
        return this.brands.children.some((item) => item.slug === selectedBrand);
      }
      return false;
    },

    updateSelectedBrand(event: Event, slug: string) {
      const target = event.target as HTMLInputElement;

      if (target.checked && this.formData.selectedBrand === slug && !this.currentPathname.includes("brand")) {
        target.checked = false;
        this.formData.selectedBrand = "";
      }

      if (target.checked) {
        this.formData.selectedBrand = slug;
      } else {
        this.formData.selectedBrand = "";
      }
    },

    updateSelectedBrands(event: Event, brandName: string) {
      const target = event.target as HTMLInputElement;
      if (target.checked) {
        this.formData[brandName] = true;
      } else {
        this.formData[brandName] = false;
      }
    },

    applyFilters() {
      const url = new URL(window.location.href);
      let selectedBrand = "";
      this.currentPage = 1;
      if (!this.is_brand_multiValued) {
        selectedBrand = this.formData.selectedBrand;
        if (selectedBrand && this.brands?.children?.length > 0 && this.formData.selectedBrand !== "") {
          const brand: any = this.brands.children.find((b: any) => b.slug === selectedBrand);
          this.current_brand_id = brand.nodeId;
          this.current_brand_slug = selectedBrand;
          if (this.current_brand_slug !== "" && this.currentPathname.includes("brand")) {
            this.fetchCategoryMetaDataBySlug();
          }
          if (this.current_brand_id) {
            this.fetchProductList();
          }
          url.searchParams.set("brand", selectedBrand);
        } else {
          this.active_value_facet = {} as FacetValue;
          this.active_facet_details = {};
          this.current_brand_id = "";
          if (this.currentPathname.includes("brand") && this.currentPathname.includes("shop")) {
            window.location.href = "/shop/";
          }
          this.fetchProductList();
        }
      } else {
        // Multi-valued brands
        const selectedBrands = Object.keys(this.formData).filter((key) => this.formData[key] === true);
        if (selectedBrands.length > 0) {
          url.searchParams.set("brand", selectedBrands.join(","));
        } else {
          url.searchParams.delete("brand");
        }
      }
      if (this.current_brand_id !== "") {
        history.pushState({}, "", `/shop/brand/${selectedBrand}/`);
      } else if (this.currentCategory !== "" && this.currentCategory !== "brand" && this.currentPathname !== "/shop") {
        history.pushState({}, "", `/shop/${this.currentCategory}/`);
      } else {
        history.pushState({}, "", `/shop/`);
      }
    },

    //dropdown for items per page options
    toogleOptionDropdown() {
      this.showOptionDropdown = !this.showOptionDropdown;
    },
    closeOptionDropdown() {
      this.showOptionDropdown = false;
    },
    selectOption(option: { value: string; label: string }) {
      this.currentIPPLabel = option.label;
      this.currentIPPValue = option.value;
      this.currentPage = 1;
      this.fetchProductList();
      this.closeOptionDropdown();
    },

    //dropdown for sorting options
    toogleSortDropdown() {
      this.showSortDropdown = !this.showSortDropdown;
    },
    closeSortDropdown() {
      this.showSortDropdown = false;
    },
    selectSortOption(option: { value: string; label: string }) {
      this.currentSortLabel = option.label;
      this.currentSortValue = option.value;
      this.currentPage = 1;
      this.fetchProductList();
      this.closeSortDropdown();
    },
  };
}
