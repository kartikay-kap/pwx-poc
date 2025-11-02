import { useStoryblokApi } from "@storyblok/astro";
const siteUrl = `${import.meta.env.PUBLIC_APP_URL}`;
const robotsDisallow = `${import.meta.env.ROBOTS_DISALLOW}`;

export async function fetchSiteConfig() {
  try {
    const storyblokApi = useStoryblokApi();
    const contentVersion = import.meta.env.STORYBLOK_VERSION;
    const contentRegion = import.meta.env.CONTENT_REGION;
    const { data } = await storyblokApi.get(`cdn/stories/${contentRegion}/site-config`, {
      version: contentVersion || "published",
    });
    return {
      props: {
        siteSettings: data.story,
      },
    };
  } catch (error) {
    console.error("Failed to fetch site configuration:", error);
    return {
      props: {
        siteSettings: null,
      },
    };
  }
}
const generateRobotsTxt = (disallowLinks = [], baseUrl = "") => {
  const normalizedBaseUrl = baseUrl.replace(/\/+$/, "");
  const disallowPaths = disallowLinks
    .map((item) => item.link?.cached_url || item.link?.url)
    .filter(Boolean)
    .map((url) => {
      if (url.startsWith("http://") || url.startsWith("https://")) {
        try {
          const urlObj = new URL(url);
          return urlObj.pathname;
        } catch (error) {
          console.warn(`Invalid URL format: ${url}`);
          return null;
        }
      }
      return url.startsWith("/") ? url : `/${url}`;
    })
    .filter(Boolean)
    .filter((path) => path.length > 1);

  let robotsContent = "User-agent: *\n";
  if (disallowPaths.length > 0) {
    robotsContent += disallowPaths.map((path) => `Disallow: ${path}`).join("\n");
  } else {
    robotsContent += "# No specific disallow rules";
  }
  robotsContent += "\n\n# Sitemaps\n";
  robotsContent += `Sitemap: ${normalizedBaseUrl}/sitemap.xml`;

  return robotsContent;
};

export async function GET() {
  if (robotsDisallow === "true") {
    const blockedRobots = `User-agent: *
Disallow: /`;
    return new Response(blockedRobots, {
      headers: {
        "Content-Type": "text/plain",
      },
    });
  }
  try {
    const { props } = await fetchSiteConfig();
    const disallowLinks = props?.siteSettings?.content?.disallow_links || [];
    const result = generateRobotsTxt(disallowLinks, siteUrl);
    return new Response(result, {
      headers: {
        "Content-Type": "text/plain",
      },
    });
  } catch (error) {
    console.error("Error generating robots.txt:", error);
    const fallbackRobots = `User-agent: *
# Sitemaps  
Sitemap: ${siteUrl.replace(/\/+$/, "")}/sitemap.xml`;
    return new Response(fallbackRobots, {
      headers: {
        "Content-Type": "text/plain",
      },
    });
  }
}
