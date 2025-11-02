const siteUrl = `${import.meta.env.PUBLIC_APP_URL}`;
const sitemapNames = ["sitemap-products", "sitemap-brands-categories", "sitemap-cms-page", "sitemap-legacy"];

const generateSitemapIndex = (sitemapNames, baseUrl = "") => {
  // const currentDate = new Date().toISOString();
  // <lastmod>${currentDate}</lastmod>
  const normalizedBaseUrl = baseUrl.replace(/\/+$/, "");

  const sitemapEntries = sitemapNames
    .map(
      (name) => `
      <sitemap>
        <loc>${normalizedBaseUrl}/${name}.xml</loc>
      </sitemap>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
    <sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
      ${sitemapEntries}
    </sitemapindex>`;
};

export async function GET() {
  let result = "";

  result = await generateSitemapIndex(sitemapNames, siteUrl);

  return new Response(result, {
    headers: {
      "Content-Type": "application/xml",
    },
  });
}
