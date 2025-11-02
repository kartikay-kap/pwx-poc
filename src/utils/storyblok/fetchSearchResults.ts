import { getData } from "~/services/api";

export type SearchData = {
  type: string;
  id: string;
  completion: string[];
  cmsPages: any[];
  abstractProducts: any[];
  categoryCollection: any[];
  externalCmsPageCollection: any[];
};

export async function featchStoryblokSearchPageId(path: string, query: string) {
  try {
    if (query.length < 3) {
      const results: SearchData[] = [];
      return results;
    }

    const params = new URLSearchParams({
      q: encodeURIComponent(query),
    });

    const response: any = await getData(path, params);

    if (response?.data && Array.isArray(response?.data)) {
      return response?.data.map((page: any) => {
        if (page?.attributes?.storyId) {
          return page?.attributes?.storyId;
        }
        return "";
      });
    }
  } catch (e: any) {
    return {
      error: true,
      message: e.message,
    };
  }
}

export async function fetchSearchData(path: string, query: string) {
  try {
    if (query.length < 3) {
      const results: SearchData[] = [];
      return results;
    }

    const params = new URLSearchParams({
      q: encodeURIComponent(query),
    });

    const response: any = await getData(path, params);
    const results: SearchData =
      response.data.map((item: any) => ({
        type: item.type || "catalog-search-suggestions",
        id: item.id || "",
        completion: item.attributes.completion || [],
        cmsPages: item.attributes.cmsPages || [],
        abstractProducts: item.attributes.abstractProducts || [],
        categoryCollection: item.attributes.categoryCollection || [],
        externalCmsPageCollection: item.attributes.externalCmsPageCollection || [],
      })) || [];

    return results as SearchData;
  } catch (e: any) {
    return {
      error: true,
      message: e.message,
    };
  }
}
