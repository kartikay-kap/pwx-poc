import { isKeyNotEmpty, isValueNotEmpty } from "./isKeyNotEmpty";
import { parseURL } from "./storyblok/getLinkUrl";

export const defaultMetadata = {
  title: "Poolwerx | Pool Cleaning, Supplies and Maintenance | Poolwerx",
  description: "Pool Cleaning, Supplies and Maintenance",
};

const getOGImageURL = (story) => {
  if (story?.content?.featured_image) {
    const mediaContent = story?.content?.featured_image;
    if (mediaContent && mediaContent.filename && mediaContent.filename.trim() !== "") {
      return `${mediaContent.filename}/m/1200x630`;
    }
  }
  return "";
};

export const getMetadata = async (story, isProductPage = false) => {
  if (!story) return;

  let title = story.name;

  if (isProductPage) {
    title = story.product_information.name;
  }

  let description = "";
  let keywords = "";
  let fullSlug = parseURL(story.full_slug);
  let ogTitle = "";
  let ogDescription = "";
  let ogImage = "";
  let twitterTitle = "";
  let twitterDescription = "";
  // let preloadImage = await getPreloadImage(story);

  const seoOptionsExists = isKeyNotEmpty(story.content, "seo_options");

  if (seoOptionsExists) {
    const options = story.content.seo_options[0];

    const content = story.content;

    title = isValueNotEmpty(options.title) ? options.title : title;
    description = isValueNotEmpty(options.description)
      ? options.description
      : content.excerpt
        ? content.excerpt
        : defaultMetadata.description;
    keywords = isValueNotEmpty(options.keywords) ? options.keywords : "";
    ogTitle = isValueNotEmpty(options.og_title) ? options.og_title : title;
    ogDescription = isValueNotEmpty(options.og_description) ? options.og_description : defaultMetadata.description;
    twitterTitle = isValueNotEmpty(options.twitter_title)
      ? options.witter_title
      : isValueNotEmpty(ogTitle)
        ? ogTitle
        : title;
    twitterDescription = isValueNotEmpty(options.twitter_description)
      ? options.twitter_description
      : isValueNotEmpty(ogDescription)
        ? ogDescription
        : defaultMetadata.description;
    ogImage = isValueNotEmpty(options.og_image) ? options.og_image.filename : getOGImageURL(story);
  } else {
    title = title;
    description = defaultMetadata.description;
    ogTitle = title;
    twitterTitle = title;
    ogDescription = defaultMetadata.description;
    twitterDescription = defaultMetadata.description;
    ogImage = getOGImageURL(story);
  }

  return {
    title,
    description,
    keywords,
    ogTitle,
    ogDescription,
    twitterTitle,
    twitterDescription,
    ogImage,
    fullSlug,
    // preloadImage,
  };
};
