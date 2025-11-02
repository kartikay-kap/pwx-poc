import { getRelations } from "./getRelations";
import { useStoryblokRawFetchStories, useStoryblokFetchDatasource } from "./fetchStoryblokStories";

const defaultParams = {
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

export default async function generateStaticPaths() {
  let allowedPageTypes = "";
  let excludeSlugs = "";

  let params = {
    ...defaultParams,
  };
  const datasource = await useStoryblokFetchDatasource(dataSourceParams).then((response) => {
    const res = response;

    if (res.length > 0) {
      const getPageTypes = res.find((item) => item.name === "allowed-page-types");
      const getSlugs = res.find((item) => item.name === "exclude-slugs");

      if (getPageTypes !== undefined) {
        allowedPageTypes = getPageTypes.value;
        params.filter_query.component.in = allowedPageTypes;
      }

      if (getSlugs !== undefined) {
        excludeSlugs = getSlugs.value;
        params.excluding_slugs = excludeSlugs;
      }
    }
  });

  const storiesData = await useStoryblokRawFetchStories(params);

  let paths = [];

  storiesData.map((story) => {
    let path = "";

    if (story.path) {
      path = story.path;
    } else if (story.full_slug) {
      path = story.full_slug;
    } else {
      path = story.slug;
    }

    if (path === "/") {
      path = undefined;
    } else {
      path = `/${path}/`;
    }

    let finalPath = path;
    if (finalPath !== undefined && finalPath.slice(-2) === "//") {
      finalPath = finalPath.slice(0, -1);
    }

    paths.push({
      props: { slug: finalPath },
      params: {
        slug: finalPath,
      },
      publishedAt: story.published_at,
    });
  });

  return paths;
}
