import { useStoryblokApi, type ISbStoriesParams } from "@storyblok/astro";

export async function GET({ url }) {
  const stories = url.searchParams.get("stories");

  const storyblokApi = useStoryblokApi();

  const contentRegion = import.meta.env.CONTENT_REGION;

  // todo lets users fetch any story by providing an id
  // might not be safe if sensitive data is stored in some stories
  // Probly needs a flag in site-config to add documents to exclude which can be filtered here bfore returning
  try {
    const storyblokApiParams = {
      version: "published",
      by_ids: stories,
      per_page: 20,
    } as ISbStoriesParams;

    const data = await storyblokApi.get("cdn/stories", storyblokApiParams);
    return new Response(JSON.stringify(data), { status: 200 });
  } catch (error) {
    console.error("Error fetching from Storyblok:", error);
    return new Response(JSON.stringify({ error: "Failed to fetch stories" }), { status: 500 });
  }
}
