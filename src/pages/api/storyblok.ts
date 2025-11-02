import { useStoryblokApi, type ISbStoriesParams } from "@storyblok/astro";
import { getRelations } from "~/utils/storyblok/getRelations";

export async function GET({ url }) {
  const storyblokApi = useStoryblokApi();

  const contentRegion = import.meta.env.CONTENT_REGION;

  try {
    const storyblokApiParams = {
      starts_with: `${contentRegion}/blog/news`,
      version: import.meta.env.DEV ? "draft" : "published",
      resolve_links: "story",
      resolve_relations: getRelations(),
      resolve_links_level: 2,
    } as ISbStoriesParams;

    // Extract query parameters
    const searchParams = new URL(url).searchParams;
    const per_page = parseInt(searchParams.get("per_page") || "25", 10);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const starts_with = searchParams.get("starts_with") || "";
    const sort_by = searchParams.get("sort_by") || "";
    const filter_query_category = searchParams.get("filter_query[category][in]") || "";
    const filter_query_position = searchParams.get("filter_query[position][in]") || "";
    const filter_query_location = searchParams.get("filter_query[location][in]") || "";
    const filter_query_careerType = searchParams.get("filter_query[careerType][in]") || "";
    const filter_query_employmentType = searchParams.get("filter_query[employmentType][in]") || "";
    const excluding_ids = searchParams.get("excluding_ids") || "";

    const params = {
      ...storyblokApiParams,
      starts_with,
      per_page,
      page,
      sort_by,
    };

    if (filter_query_category) {
      params["filter_query"] = {
        category: {
          // in: "events,awards",
          in: filter_query_category,
        },
      };
    }

    if (filter_query_position) {
      params["filter_query"] = {
        position: {
          // in: "events,awards",
          in: filter_query_position,
        },
      };
    }

    if (filter_query_location) {
      params["filter_query"] = {
        location: {
          // in: "events,awards",
          in: filter_query_location,
        },
      };
    }

    if (filter_query_careerType) {
      params["filter_query"] = {
        role_type: {
          // in: "events,awards",
          in: filter_query_careerType,
        },
      };
    }

    if (filter_query_employmentType) {
      params["filter_query"] = {
        employment_type: {
          // in: "events,awards",
          in: filter_query_employmentType,
        },
      };
    }

    if (excluding_ids) {
      params["excluding_ids"] = excluding_ids;
    }

    // Fetch data from Storyblok API
    const data = await storyblokApi.get("cdn/stories", params);
    return new Response(JSON.stringify(data), { status: 200 });
  } catch (error) {
    console.error("Error fetching from Storyblok:", error);
    return new Response(JSON.stringify({ error: "Failed to fetch stories" }), { status: 500 });
  }
}
