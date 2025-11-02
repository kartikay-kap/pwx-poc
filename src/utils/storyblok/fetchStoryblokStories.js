import { useStoryblokApi } from "@storyblok/astro";
import { getRelations } from "./getRelations";

export const useStoryblokRawFetchStories = async (params) => {
  const storyblokApi = useStoryblokApi();

  let pages = 0;
  const stories = [];
  const pageInfo = await storyblokApi.get("cdn/stories/", params);

  stories.push(...pageInfo.data.stories);

  const { total } = pageInfo.headers;
  const perPage = pageInfo.headers.per_page || (total > 25 ? 25 : null);

  /* if params "per_page" is added as an API in body request pageInfo.headers["per-page"] is populated
    Useful in certain scenarios for example the homepage or sliders
    Todo this needs to be modified such that per_page is the limit and total is dynamically 
    generated based on the total rows. if the rows are 100+ best if we only load what's required.
*/
  if (perPage && !pageInfo.headers["per-page"]) {
    pages = Math.ceil(total / perPage);
  }

  for (let page = 2; page <= pages; page += 1) {
    const pageInfo2 = await storyblokApi.get("cdn/stories/", {
      ...params,
      page,
    });
    stories.push(...pageInfo2.data.stories);
  }

  return stories;
};

export const fetchAllowedStories = async () => {
  const params = {
    version: `${import.meta.env.STORYBLOK_VERSION}`,
    resolve_links: "url",
    resolve_relations: getRelations(),
    filter_query: {
      component: {},
    },
  };

  const dataSourceParams = {
    datasource: "generate-page-filters",
    cv: Math.floor(Math.random() * 9000000000) + 1000000000,
  };

  const datasource = await useStoryblokFetchDatasource(dataSourceParams).then((response) => {
    const res = response;
    if (res.length > 0) {
      const getPageTypes = res.find((item) => item.name === "allowed-page-types");
      const getSlugs = res.find((item) => item.name === "exclude-slugs");

      if (getPageTypes !== undefined) {
        params.filter_query.component.in = getPageTypes.value;
      }

      if (getSlugs !== undefined) {
        params.excluding_slugs = getSlugs.value;
      }
    }
  });
  const storiesData = await useStoryblokRawFetchStories(params);

  return storiesData;
};

export const useStoryblokFetchStory = async (id, params) => {
  const storyblokApi = useStoryblokApi();

  const story = await storyblokApi.get(`cdn/stories/${id}`, params);

  return story;
};

export const useStoryblokFetchDatasource = async (params) => {
  const storyblokApi = useStoryblokApi();
  let datasource = [];

  await storyblokApi
    .get(`cdn/datasource_entries`, params)
    .then((response) => {
      if (response) {
        datasource = response.data.datasource_entries;
      }
    })
    .catch((error) => {
      console.log("error", error);
    });

  return datasource;
};

export const useStoryblokFetchData = async (options) => {
  const storyblokApi = useStoryblokApi();
  const stories = [];
  const params = {
    resolve_relations: getRelations(),
    sort_by: "created_at:desc",
    per_page: 25,
    page: 1,
    is_startpage: 0,
    version: `${import.meta.env.STORYBLOK_VERSION}`,
    ...options,
  };
  const pageInfo = await storyblokApi.get("cdn/stories/", params);
  stories.push(...pageInfo.data.stories);

  return stories;
};
