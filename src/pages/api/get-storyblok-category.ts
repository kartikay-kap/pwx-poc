import { useStoryblokApi, type ISbStoriesParams } from "@storyblok/astro";

export async function GET({}) {
  try {
    const contentRegion = import.meta.env.CONTENT_REGION;
    const storyblokApi = useStoryblokApi();
    const storyblokApiParams = {
      starts_with: `${contentRegion}/product-category`,
      version: import.meta.env.DEV ? "draft" : "published",
      per_page: 100,
    } as ISbStoriesParams;

    const response = await storyblokApi.get("cdn/stories", storyblokApiParams);

    if (response?.data) {
      return new Response(JSON.stringify(response.data), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
        },
      });
    }
    return new Response(JSON.stringify({ error: "No data found" }), {
      status: 404,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Failed to fetch categories from Storyblok", error);
    return new Response(JSON.stringify({ error: "Failed to fetch categories from Storyblok" }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }
}
