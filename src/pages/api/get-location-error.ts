import { loadEnv } from "vite";
import { useStoryblokApi, type ISbStoriesParams } from "@storyblok/astro";

const env = loadEnv("ENVV", process.cwd(), "");

export async function GET({ request }) {
  const storyblokApi = useStoryblokApi();
  let page = 1;
  let perPage = 50;
  let totalPages = 1;
  const params = {
    version: `published`,
    starts_with: `${env.CONTENT_REGION}/locations/`,
    per_page: perPage,
    page: page,
    resolve_links: "url",
    cv: Date.now(),
  };

  let dublicateIdString = [];
  let noStateString = [];
  let noIDString = [];

  const idMap = new Map();

  const storyblokData = await storyblokApi.get("cdn/stories", params);

  if (storyblokData.data && storyblokData.data.stories) {
    storyblokData.data.stories.forEach((story) => {
      const splitName = story?.name?.split("-");
      let id = "";
      if (splitName.length > 1) {
        id = splitName[1];
        if (!id) {
          noIDString.push(`${env.CONTENT_REGION.toUpperCase()}-${id}, ${story?.name}, ${story?.full_slug}`);
        }
        if (idMap.has(id)) {
          const existingStory = idMap.get(id);
          // dublicateIdString.push({
          //   existingDublicate: `${env.CONTENT_REGION.toUpperCase()}-${id}, in story name: ${existingStory?.name}, with slug ${existingStory?.full_slug}`,
          //   duplicate: `${env.CONTENT_REGION.toUpperCase()}-${id}, in story: ${story?.name}, with slug ${story?.full_slug}`,
          // });
          dublicateIdString.push({
            fid: `${env.CONTENT_REGION.toUpperCase()}-${id}`,
            tradingName: existingStory?.name,
            url: existingStory?.full_slug,
            duplicateFid: `${env.CONTENT_REGION.toUpperCase()}-${id}`,
            duplicateTradingName: story?.name,
            duplicateUrl: story?.full_slug,
          });

        } else {
          idMap.set(id, story);
        }
        // if (idSet.has(id)) {
        //   console.log("Duplicate ID found:", id, "in story:", story?.name, ",", story?.full_slug);
        // } else {
        //   idSet.add(id);
        // }
      }
      if (!story.content.state) {
        noStateString.push(`${env.CONTENT_REGION.toUpperCase()}-${id}, ${story?.name}, ${story?.full_slug}`);
        // console.log("US-" + id, ",", story?.name, ",", story?.full_slug);
      }
    });
  }

  if (storyblokData.headers.total) {
    totalPages = Math.ceil(storyblokData.headers.total / perPage) + 1;
  }

  page += 1;
  while (page <= totalPages) {
    // console.log("Fetching page:", page);
    params.page = page;
    const nextPageData = await storyblokApi.get("cdn/stories", params);
    if (nextPageData.data && nextPageData.data.stories) {
      nextPageData.data.stories.forEach((story) => {
        const splitName = story?.name?.split("-");
        let id = "";
        if (splitName.length > 1) {
          id = splitName[1];
          if (!id) {
            noIDString.push(`${env.CONTENT_REGION.toUpperCase()}-${id}, ${story?.name}, ${story?.full_slug}`);
          }
          if (idMap.has(id)) {
            const existingStory = idMap.get(id);
            // dublicateIdString.push({
            //   existingDublicate: `${env.CONTENT_REGION.toUpperCase()}-${id}, with name: ${existingStory?.name}, and slug ${existingStory?.full_slug}`,
            //   duplicate: `${env.CONTENT_REGION.toUpperCase()}-${id}, in story: ${story?.name}, with slug ${story?.full_slug}`,
            // });
            dublicateIdString.push({
              fid: `${env.CONTENT_REGION.toUpperCase()}-${id}`,
              tradingName: existingStory?.name,
              url: existingStory?.full_slug,
              duplicateFid: `${env.CONTENT_REGION.toUpperCase()}-${id}`,
              duplicateTradingName: story?.name,
              duplicateUrl: story?.full_slug,
            });

          } else {
            idMap.set(id, story);
          }
        }
        if (!story.content.state) {
          noStateString.push(`${env.CONTENT_REGION.toUpperCase()}-${id}, ${story?.name}, ${story?.full_slug}`);
        }
      });
    }
    page += 1;
  }

  // Generate CSV for duplicates
  const generateDuplicateCSV = (duplicates) => {
  const headers = [
    'fid',
    'pwx-trading-name',
    'URL',
    'type',
    'duplicate fid',
    'duplicate pwx-trading-name',
    'duplicate URL'
  ];
  const rows = [headers.join(',')];

  duplicates.forEach(({ existingDuplicate, duplicate }) => {
    // Parse both existing and duplicate strings using RegEx
    const parseEntry = (entry) => {
      const match = entry?.match(/^([A-Z]+-\d+), in story(?: name)?: (.*), with slug (.*)$/);
      if (match) {
        return {
          fid: match[1],
          tradingName: match[2],
          url: match[3],
        };
      }
      return { fid: '', tradingName: '', url: '' };
    };

    const original = parseEntry(existingDuplicate);
    const dup = parseEntry(duplicate);

    rows.push([
      original.fid,
      `"${original.tradingName}"`,
      original.url,
      'duplicate',
      dup.fid,
      `"${dup.tradingName}"`,
      dup.url
    ].join(','));
  });

  return rows.join('\n');
};


  console.log("duplicateIdString",dublicateIdString);
  const duplicateCSV = generateDuplicateCSV(dublicateIdString);
  console.log('Duplicate CSV:\n', duplicateCSV);

  const downloadCSV = (csvString, filename = 'duplicate_stories.csv') => {
      const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      URL.revokeObjectURL(url); // Clean up
  };

  downloadCSV(duplicateCSV);

  const data = {
    dublicate_ids: dublicateIdString,
    no_state: noStateString,
    no_id: noIDString,
    message: "Locations Processed Successfully",
  };

  return new Response(JSON.stringify(data), { status: 200, headers: { "Content-Type": "application/json" } });
}
