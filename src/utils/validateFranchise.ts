import { loadEnv } from "vite";
import { useStoryblokApi, type ISbStoriesParams } from "@storyblok/astro";

const env = loadEnv("ENVV", process.cwd(), "");

function processStories(
  stories,
  idMap: Map<string, any>,
  duplicateIdString: any[],
  missingStateString: string[],
  missingIdString: string[],
  contentRegion: string
) {
  stories.forEach((story) => {
    const splitName = story?.name?.split("-");
    let id = "";
    if (splitName.length > 1) {
      id = splitName[1];
      if (!id) {
        missingIdString.push({
          "Fid":`${contentRegion}-${id}`, 
          "Pwx Trading Name": `${story?.name}`, 
          "URL":`${story?.full_slug}`
          });
      }
      if (idMap.has(id)) {
        const existingStory = idMap.get(id);
        duplicateIdString.push({
          "Fid": `${contentRegion}-${id}`,
          "Pwx Trading Name": existingStory?.name,
          "URL": existingStory?.full_slug,
          "Duplicate Fid": `${contentRegion}-${id}`,
          "Duplicate Pwx Trading Name": story?.name,
          "Duplicate URL": story?.full_slug,
        });
      } else {
        idMap.set(id, story);
      }
    }
    if (!story.content.state) {
      missingStateString.push({
        "Fid":`${contentRegion}-${id}`, 
        "Pwx Trading Name": `${story?.name}`, 
        "URL":`${story?.full_slug}`
      });
    }
  });
}

export async function getFranchiseSummary(requestUrl: string) {
  try {
    const storyblokApi = useStoryblokApi();

    const url = new URL(requestUrl);
    // const contentRegionTest = url.searchParams.get("country") ?? "au";
    // console.log("contentRegion", contentRegionTest);

    let page = 1;
    const perPage = 50;
    const idMap = new Map();
    const duplicateIdString = [];
    const missingStateString = [];
    const missingIdString = [];
    const contentRegion = env.CONTENT_REGION;
    const version = url.searchParams.get("version") ?? "published";

    const params: ISbStoriesParams = {
      version: `${version}`,
      starts_with: `${contentRegion}/locations/`,
      per_page: perPage,
      page: page,
      resolve_links: "url",
      cv: Date.now(),
    };

    // Fetch first page
    const firstPageData = await storyblokApi.get("cdn/stories", params);
    const totalStories = parseInt(firstPageData.headers.total, 10);
    // console.log("Total stories", firstPageData);
    let totalPages = Math.ceil(totalStories / perPage);

    processStories(
      firstPageData.data.stories,
      idMap,
      duplicateIdString,
      missingStateString,
      missingIdString,
      contentRegion
    );

    // Fetch remaining pages
    for (page = 2; page <= totalPages; page++) {
      params.page = page;
      const nextPageData = await storyblokApi.get("cdn/stories", params);
      processStories(
        nextPageData.data.stories,
        idMap,
        duplicateIdString,
        missingStateString,
        missingIdString,
        contentRegion
      );
    }

    const data = {
      duplicate_ids: duplicateIdString,
      missing_state: missingStateString,
      missing_ids: missingIdString,
      contentRegion: contentRegion,
      summary: {
        total_duplicates: duplicateIdString.length,
        total_missing_state: missingStateString.length,
        total_missing_ids: missingIdString.length,
      },
      message: "Locations Processed Successfully",
    };

    // console.log("data", data);

    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error fetching or processing stories:", error);
    return new Response(
      JSON.stringify({
        message: "Failed to process locations",
        error: error.message,
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}


export async function readableStreamToString(stream: Readable | any): Promise<string> {
  return await new Promise((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    stream.on('data', (chunk: Uint8Array) => chunks.push(chunk));
    stream.on('error', reject);
    stream.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
  });
}

