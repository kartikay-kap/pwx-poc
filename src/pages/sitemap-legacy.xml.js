import { useStoryblokApi } from "@storyblok/astro";
import Papa from "papaparse";

const contentRegion = import.meta.env.CONTENT_REGION;

export async function GET() {
  const storyblokApi = useStoryblokApi();

  try {
    const response = await storyblokApi.get(`cdn/stories/${contentRegion}/site-config`, {
      version: `${import.meta.env.STORYBLOK_VERSION}`,
    });

    const sitemap = response?.data?.story?.content?.Sitemap;

    if (!sitemap?.filename) throw new Error("No sitemap file found");

    const csvResponse = await fetch(sitemap.filename);
    const csvText = await csvResponse.text();

    const parseResult = Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      delimitersToGuess: [",", "\t", "|", ";"],
    });

    const jsonData = parseResult.data;

    const sitemapUrls = jsonData
      .filter((row) => row["Top pages"])
      .map((row) => `  <url><loc>${row["Top pages"]}</loc></url>`)
      .join("\n");

    const legacySitemap = `<?xml version="1.0" encoding="UTF-8"?>
        <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
        ${sitemapUrls}
        </urlset>`;

    return new Response(legacySitemap, {
      headers: {
        "Content-Type": "application/xml",
      },
    });
  } catch (error) {
    console.error("Error fetching site config:", error);
    return new Response("Error generating legacy sitemap", { status: 500 });
  }
}
