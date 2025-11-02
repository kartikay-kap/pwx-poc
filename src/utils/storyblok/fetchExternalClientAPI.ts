import { getData, getLocationData } from "~/services/api";
import type {
  PopularProductAPIResponse,
  ProductCategoryBrandAPIResponse,
  ProductDetailsAPIResponse,
  ProductAPIResponse,
  CategoryTreesAPIResponse,
} from "../../types/product";
import { useStoryblokApi, type ISbStoriesParams } from "@storyblok/astro";
const BASE_URL = import.meta.env.BASE_URL;

type ProductCardImage = {
  externalUrlLarge: string;
  externalUrlSmall: string;
};

export type ProductCardAPIFormat = {
  id: string;
  abstractName: string;
  image: ProductCardImage;
  abstractSku: string;
  url: string;
  categories: string;
  defaultConcreteSku: string;
  brandName: string;
  isFeatured?: boolean;
};

export type ProductDetailsCardAPIFormat = {
  id: string;
  abstractName: string;
  image: ProductCardImage;
  abstractSku: string;
  url: string;
  categories: string;
  defaultConcreteSku: string;
};

export function extractUsableImageURL(images: any): ProductCardImage {
  if (images.length == 0) {
    let imageURL: ProductCardImage = {
      externalUrlLarge: "/assets/images/loadingImage.png",
      externalUrlSmall: "/assets/images/loadingImage.png",
    };
    return imageURL;
  }

  let imageURL: ProductCardImage = {
    externalUrlSmall: images[0]["externalUrlSmall"],
    externalUrlLarge: images[0]["externalUrlLarge"],
  };
  return imageURL;
}

export function extractPDPUrl(name: string, sku: string, concreteSku: string, mainCategory: string) {
  let productURL = "/shop/";
  productURL += mainCategory + "/";
  productURL += sku + "/";
  productURL += concreteSku;
  // productURL += formatProductURL(name.replaceAll(" ", "-"));
  // productURL += "_" + sku.toLowerCase() + "/";
  return productURL;
}

async function fetchCategoryTrees(): Promise<CategoryTreesAPIResponse> {
  try {
    const data = await getData<CategoryTreesAPIResponse>(`/category-trees`);
    return data as CategoryTreesAPIResponse;
  } catch (e: any) {
    return {
      error: true,
      message: e.message,
    };
  }
}

async function fetchCategoryBrandData(searchQuery?: string): Promise<ProductCategoryBrandAPIResponse> {
  try {
    if (searchQuery !== "") {
      const data = await getData<ProductCategoryBrandAPIResponse>(`/catalog-search?q=${searchQuery}`);
      return data as ProductCategoryBrandAPIResponse;
    } else {
      const data = await getData<ProductCategoryBrandAPIResponse>(`/catalog-search`);
      return data as ProductCategoryBrandAPIResponse;
    }
  } catch (e: any) {
    return {
      error: true,
      message: e.message,
    };
  }
}

async function fetchCategoryListFromStoryblok(contentRegion: string) {
  try {
    const storyblokApi = useStoryblokApi();
    const storyblokApiParams = {
      starts_with: `${contentRegion}/product-category`,
      version: import.meta.env.DEV ? "draft" : "published",
      per_page: 100,
    } as ISbStoriesParams;

    const response = await storyblokApi.get("cdn/stories", storyblokApiParams);
    return response;
  } catch (error) {
    throw new Error("Failed to fetch categories from Storyblok");
  }
}

async function fetchLocationData() {
  try {
    const response = await getLocationData();
    return response;
  } catch (e: any) {
    return {
      error: true,
      message: e.message,
    };
  }
}

async function fetchCategoryMetaByslug(slug: string): Promise<ProductCategoryBrandAPIResponse> {
  try {
    const data = await getData<ProductCategoryBrandAPIResponse>(`/category-nodes/${slug}/`);
    return data as ProductCategoryBrandAPIResponse;
  } catch (e: any) {
    return {
      error: true,
      message: e.message,
    };
  }
}

async function fetchProductListData(params: URLSearchParams): Promise<ProductCategoryBrandAPIResponse> {
  try {
    const response = await getData<ProductCategoryBrandAPIResponse>(`/catalog-search`, params);
    return response as ProductCategoryBrandAPIResponse;
  } catch (e: any) {
    return {
      error: true,
      message: e.message,
    };
  }
}

async function fetchAbstractProductDetails(path: string, params?: URLSearchParams) {
  try {
    const response = await getData<ProductDetailsAPIResponse>(path, params);
    return response as ProductDetailsAPIResponse;
  } catch (e: any) {
    return {
      error: true,
      message: e.message,
    };
  }
}

async function fetchConcreteProductDetails(path: string, params?: URLSearchParams) {
  try {
    const response = await getData<ProductDetailsAPIResponse>(path, params);
    return response as ProductDetailsAPIResponse;
  } catch (e: any) {
    return {
      error: true,
      message: e.message,
    };
  }
}

async function fetchPopularProducts(path: string, params: URLSearchParams) {
  try {
    const response = await getData<ProductAPIResponse>(path, params);
    return response;
  } catch (e: any) {
    return {
      error: true,
      message: e.message,
    };
  }
}

async function fetchPromotionProducts(path: string, params: URLSearchParams) {
  try {
    const response = await getData<ProductAPIResponse>(path, params);
    return response;
  } catch (e: any) {
    return {
      error: true,
      message: e.message,
    };
  }
}

async function fetchProductRelated(path: string, params?: URLSearchParams) {
  try {
    const response = await getData<PopularProductAPIResponse>(path, params);
    return response as PopularProductAPIResponse;
  } catch (e: any) {
    return {
      error: true,
      message: e.message,
    };
  }
}

function parsePLPDataFormat(productPLPResponse: any): ProductCardAPIFormat[] {
  const abstractProducts: ProductCardAPIFormat[] = [];
  if (
    !(
      productPLPResponse &&
      productPLPResponse.data &&
      productPLPResponse.data.length > 0 &&
      productPLPResponse.data[0].attributes
    )
  ) {
    return abstractProducts;
  }

  if (productPLPResponse?.data[0].type === "catalog-search") {
    const productPLPData = productPLPResponse.data[0].attributes;

    if (!productPLPData.error && productPLPData.abstractProducts && Array.isArray(productPLPData.abstractProducts)) {
      productPLPData.abstractProducts.forEach((prod: any) => {
        let productURL = "/product";
        productURL = extractPDPUrl(prod.abstractName, prod.abstractSku, prod.defaultConcreteSku, prod.mainCategoryKey);

        const productCard: ProductCardAPIFormat = {
          id: "",
          abstractName: prod.abstractName,
          abstractSku: prod.abstractSku,
          image: extractUsableImageURL(prod?.images),
          url: productURL,
          categories: prod.mainCategoryKey,
          defaultConcreteSku: prod.defaultConcreteSku,
          brandName: prod.brandName,
          isFeatured: false, // isFeatured is not provided in response, handling it on frontend
        };
        if (productPLPResponse.included) {
          const findIncludedProductIndex = productPLPResponse.included.findIndex(
            (innerProd: any) => innerProd.id === prod.abstractSku,
          );
          if (findIncludedProductIndex > -1) {
            const includedItem: any = productPLPResponse.included[findIncludedProductIndex];
            productCard.id = includedItem.id;
            if (productCard.url === "/product") {
              productCard.url = includedItem?.attributes?.url || "/product/" + prod.abstractSku;
            }
          }
        }
        abstractProducts.push(productCard);
      });
    }
    return abstractProducts;
  }
  return abstractProducts;
}

export {
  fetchCategoryBrandData,
  // fetchCategoryMeta,
  fetchProductListData,
  fetchAbstractProductDetails,
  fetchConcreteProductDetails,
  fetchProductRelated,
  fetchPopularProducts,
  parsePLPDataFormat,
  fetchCategoryMetaByslug,
  fetchLocationData,
  fetchPromotionProducts,
  fetchCategoryTrees,
  fetchCategoryListFromStoryblok,
};
