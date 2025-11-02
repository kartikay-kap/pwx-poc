import { useStoryblokApi } from "@storyblok/astro";

const siteUrl = `${import.meta.env.PUBLIC_APP_URL}`;
const contentRegion = import.meta.env.CONTENT_REGION;

const dataSourceParams = {
  datasource: "generate-page-filters",
  cv: Math.floor(Math.random() * 9000000000) + 1000000000,
  dimension: "default",
  page: 1,
  per_page: 1000,
};

let allowedPageTypes = "";
let excludeSlugs = "";

const defaultParams = {
  version: `${import.meta.env.STORYBLOK_VERSION}`,
  resolve_links: "url",
  starts_with: `${contentRegion}/`,
  cv: Date.now(),
  filter_query: {
    component: {},
  },
};

export const useStoryblokRawFetchStories = async (defaultParams) => {
  const storyblokApi = useStoryblokApi();

  let pages = 0;
  const stories = [];
  const pageInfo = await storyblokApi.get(`cdn/stories/`, defaultParams);

  stories.push(...pageInfo.data.stories);

  const { total } = pageInfo.headers;
  const perPage = pageInfo.headers["per-page"] || (total > 25 ? 25 : null);

  /* if params "per_page" is added as an API in body request pageInfo.headers["per-page"] is populated
    Useful in certain scenarios for example the homepage or sliders
    Todo this needs to be modified such that per_page is the limit and total is dynamically 
    generated based on the total rows. if the rows are 100+ best if we only load what's required.
*/
  if (perPage) {
    pages = Math.ceil(total / perPage);
  }

  for (let page = 2; page <= pages; page += 1) {
    const pageInfo2 = await storyblokApi.get(`cdn/stories/`, {
      ...defaultParams,
      page,
    });
    stories.push(...pageInfo2.data.stories);
  }

  return stories;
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

const transformURL = (baseURL) => {
  let url = baseURL;

  if (url.includes(`${contentRegion}/home`)) {
    url = url.replaceAll(`${contentRegion}/home`, "");
  }

  const removeRegion = url.replaceAll(`/${contentRegion}/`, "/");
  const replaceTrailingSlash = removeRegion.replace(/\/+$/, "");

  return `${replaceTrailingSlash}/`;
};

export async function GET() {
  const sitemapUrls = [];

  const generateSitemapContent = async () => {
    const sitemapFileContent = `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
        ${sitemapUrls.join("")}
      </urlset>
      `;

    return sitemapFileContent;

    // await saveFileFactory("sitemap.xml", sitemapFileContent, destination);
  };

  let result = "";

  await useStoryblokFetchDatasource(dataSourceParams).then((response) => {
    const res = response;
    if (res.length > 0) {
      let getPageTypes = res.find((item) => item.name === "allowed-page-types");
      let getSlugs = res.find((item) => item.name === "exclude-slugs");
      if (getPageTypes !== undefined) {
        allowedPageTypes = getPageTypes.value;
        console.log("allowedPageTypes", allowedPageTypes);
        defaultParams.filter_query.component.in = allowedPageTypes;
      }

      if (getSlugs !== undefined) {
        excludeSlugs = getSlugs.value
          .split(",")
          .map((item) => `${contentRegion}/${item}`)
          .join(",");
        console.log("excludeSlugs", excludeSlugs);
        defaultParams.excluding_slugs = excludeSlugs;
      }
    }
  });

  const [paths] = await Promise.all([useStoryblokRawFetchStories(defaultParams)]);

  // generate xml content for storyblok pages
  paths.forEach((entry) => {
    // console.log("sitemap entry::", entry);
    let full_slug = entry.full_slug;

    if ((full_slug.includes("/locations/") || full_slug.includes("/locations-stage/")) && entry.path) {
      full_slug = entry.path;
    }

    sitemapUrls.push(
      `\n <url><loc>${transformURL(siteUrl + full_slug)}</loc>${entry.published_at !== null ? `<lastmod>${entry.published_at}</lastmod>` : ""}</url>`,
    );
  });

  result = await generateSitemapContent();

  return new Response(result, {
    headers: {
      "Content-Type": "application/xml",
    },
  });
}
