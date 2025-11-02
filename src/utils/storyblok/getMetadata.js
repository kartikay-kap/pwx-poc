import { isKeyNotEmpty, isValueNotEmpty } from "../objects/isKeyNotEmpty";
// import { getImagesOptimized, unpicOptimizer } from '../image/imagesOptimizations';

export const defaultMetadata = {
  title: "Pool Cleaning, Supplies and Maintenance",
  description:
    "Poolwerx is Australia&#039;s largest pool and spa maintenance network, offering pool services and supplies. Contact your local Poolwerx for your pool needs, today!",
};

// const getImageOptions = {
//   image: {
//     widths: [400, 900, 1440],
//     heights: [300, 300, 700],
//     width: 1920,
//     height: 700,
//     sizes: '(min-width: 1400px) 1440px, (min-width: 768px) 900px, (min-width: 320px) 300px, 1440px',
//     loading: 'eager',
//   },
// };

const getHeroFilename = (data) => {
  // Array of hero component types to filter
  const heroComponents = [
    "hero-banner",
    "hero-franchise",
    "single-promotion-banner",
    "tier-five-hero",
    "tier-four-hero",
    "tier-three-hero",
    "tier-two-hero",
  ];

  // If no valid filename found in before_main_content, check body array
  if (data.body && Array.isArray(data.body)) {
    // Filter the body array to find matching hero components
    const filteredHeroes = data.body.filter((item) => heroComponents.includes(item.component));

    if (filteredHeroes.length > 0) {
      // Process each filtered hero component
      for (const hero of filteredHeroes) {
        if (hero.component === "tier-three-hero") {
          // Check if media_third exists and it's filename is not empty
          if (isKeyNotEmpty(hero, "media_third") && isValueNotEmpty(hero.media_third.filename)) {
            return `${hero.media_third.filename}/m/1200x630`;
          }
        } else {
          // Check if backgroundImage exists and it's filename is not empty
          if (isKeyNotEmpty(hero, "backgroundImage") && isValueNotEmpty(hero.backgroundImage.filename)) {
            return `${hero.backgroundImage.filename}/m/1200x630`;
          }

          // If no valid backgroundImage, check for media
          if (isKeyNotEmpty(hero, "media") && isValueNotEmpty(hero.media.filename)) {
            return `${hero.media.filename}/m/1200x630`;
          }

          // If no valid backgroundImage and media, check for image
          if (isKeyNotEmpty(hero, "image") && isValueNotEmpty(hero.image.filename)) {
            return `${hero.image.filename}/m/1200x630`;
          }
        }
      }
    } else {
      if (isKeyNotEmpty(data, "featured_image") && isValueNotEmpty(data.featured_image.filename)) {
        return `${data.featured_image.filename}/m/1200x630`;
      }
    }
  }

  // Return null if no valid filename is found
  return null;
};

// const getPreloadImage = async (story) => {
//   const isBodyExists = isKeyNotEmpty(story.content, 'body');
//   let imageAttributes = null;
//   if (isBodyExists) {
//     const heroObj = story.content.body.find((bodyItem) => heroComponents.includes(bodyItem.component)) || null;
//     if (heroObj !== null) {
//       const imageKey = Object.hasOwn(heroObj, 'image') ? heroObj['image'] : null;
//       if (imageKey !== null) {
//         const imageObj = heroObj['image'];
//         if (imageObj && imageObj.filename && getImageOptions.hasOwnProperty(imageKey)) {
//           const imageAssets = await getImagesOptimized(imageObj.filename, getImageOptions[imageKey], unpicOptimizer);
//           return imageAssets && imageAssets.attributes ? imageAssets.attributes : null;
//         }
//       }
//     }
//   }
//   return imageAttributes;
// };

export const getMetadata = async (story, is404Page = false, isCategoryPage = false, isProductPage = false) => {
  if (!story) return;

  let title = story.name;

  if (is404Page) {
    title = "Page not found | Poolwerx";
  }

  if (isCategoryPage) {
    title = "Category page";
  }

  if (isProductPage) {
    title = "Category page";
  }

  let description = "";
  let keywords = "";
  let ogTitle = "";
  let ogDescription = "";
  let ogImage = "";
  let twitterTitle = "";
  let twitterDescription = "";
  let preloadImage = null;
  let hreflangs = [];

  const seoOptionsExists = isKeyNotEmpty(story.content, "seo_options");

  if (seoOptionsExists && story.content.seo_options[0]?.hreflangs) {
    hreflangs = story.content.seo_options[0].hreflangs;
  }

  if (seoOptionsExists) {
    const options = story.content.seo_options[0];

    title = isValueNotEmpty(options.seo_title) ? options.seo_title : title;
    description = isValueNotEmpty(options.seo_description) ? options.seo_description : defaultMetadata.description;
    keywords = isValueNotEmpty(options.seo_keyword) ? options.seo_keyword : "";
    ogTitle = isValueNotEmpty(options.seo_title) ? options.seo_title : title;
    ogDescription = isValueNotEmpty(options.seo_description) ? options.seo_description : description;
    twitterTitle = isValueNotEmpty(options.twitter_title)
      ? options.twitter_title
      : isValueNotEmpty(ogTitle)
        ? ogTitle
        : title;
    twitterDescription = isValueNotEmpty(options.twitter_description)
      ? options.twitter_description
      : isValueNotEmpty(ogDescription)
        ? ogDescription
        : defaultMetadata.description;
    ogImage =
      isKeyNotEmpty(options, "seo_og_image") && isValueNotEmpty(options.seo_og_image.filename)
        ? options.seo_og_image.filename
        : getHeroFilename(story.content);
  } else if (isProductPage) {
    const attributeData = story?.data?.attributes;

    title = isKeyNotEmpty(attributeData, "metaTitle")
      ? attributeData?.metaTitle.replaceAll("| Poolwerx", "").replaceAll("| Poolwerx Australia", "")
      : attributeData?.name;
    description = attributeData?.metaDescription !== "" ? attributeData?.metaDescription : attributeData?.name;
    ogTitle = attributeData?.name;
    twitterTitle = attributeData?.name;
    ogDescription = attributeData?.metaDescription !== "" ? attributeData?.metaDescription : attributeData?.name;
    twitterDescription = attributeData?.metaDescription !== "" ? attributeData?.metaDescription : attributeData?.name;
    keywords = attributeData?.metaKeywords !== "" ? attributeData?.metaKeywords : attributeData?.name;
    // ogImage   = getHeroFilename(story.content);
  } else if (isCategoryPage) {
    const attributeData = story?.data?.attributes;

    title = isKeyNotEmpty(attributeData, "metaTitle")
      ? attributeData?.metaTitle.replaceAll("| Poolwerx", "").replaceAll("| Poolwerx Australia", "")
      : attributeData?.name;
    description = attributeData?.metaDescription !== "" ? attributeData?.metaDescription : attributeData?.name;
    ogTitle = attributeData?.name;
    twitterTitle = attributeData?.name;
    ogDescription = attributeData?.metaDescription !== "" ? attributeData?.metaDescription : attributeData?.name;
    twitterDescription = attributeData?.metaDescription !== "" ? attributeData?.metaDescription : attributeData?.name;
    keywords = attributeData?.metaKeywords !== "" ? attributeData?.metaKeywords : attributeData?.name;
  } else {
    description = defaultMetadata.description;
    ogTitle = title;
    twitterTitle = title;
    ogDescription = defaultMetadata.description;
    twitterDescription = defaultMetadata.description;
    // ogImage = getHeroFilename(story.content);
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
    preloadImage,
    hreflangs,
  };
};
