import type { ComparisonCardStoryblok, GlobalImageStoryblok, OverviewContentStoryblok } from "component-types-sb";
import type { CardTypes } from "~/types/cards";
import type { CarouselCard } from "~/types/carousel";

import { getUrl } from "~/utils/storyblok/getLinkUrl";

type carouselType =
  | "news_items"
  | "activity_items"
  | "system_items"
  | "adventure_items"
  | "support_items"
  | "events_items"
  | "about_items"
  | "dealers_items"
  | "page_items"
  | undefined;

export const getOverviewLink = (pageType: string): string => {
  if (pageType === "news") {
    return "/news/";
  } else if (pageType === "activities") {
    return "/activities/";
  } else if (pageType === "events") {
    return "/events/";
  } else if (pageType === "systems") {
    return "/systems/";
  } else if (pageType === "adventure") {
    return "/adventure/";
  } else if (pageType === "support") {
    return "/support/";
  } else if (pageType === "dealer") {
    return "/our-dealers/";
  } else {
    return "";
  }
};

export const getOverviewType = (pageType: string): CardTypes => {
  if (pageType === "news") {
    return "article-tag-card";
  } else if (pageType === "activities") {
    return "image-card";
  } else if (pageType === "systems") {
    return "image-card";
  } else if (pageType === "adventure") {
    return "image-card";
  } else if (pageType === "support") {
    return "image-card";
  } else if (pageType === "dealer") {
    return "image-card";
  } else {
    return "image-card";
  }
};

export const getOverviewFromAPI = (blok: any): CarouselCard[] => {
  let carouselItems: CarouselCard[] = [];
  carouselItems = blok.map((activity: OverviewContentStoryblok) => {
    if (typeof activity === "string") {
      return;
    }
    if (activity?.content?.overview_content && activity?.content?.overview_content?.length > 0) {
      let img = activity?.content?.overview_content[0].featured_image;
      return {
        name: activity.name,
        image: Array.isArray(img) && img?.length > 0 ? img[0] : null,
        cta_text: activity?.content?.overview_content[0].cta_text?.replace("%name", activity.name),
        url: getUrl(activity.full_slug),
        published_at: activity.published_at,
        tags: activity?.tag_list ?? [],
        subtitle: activity?.content?.overview_content?.[0].excerpt ?? "",
        has_icon: activity?.content?.overview_content?.[0].has_icon || false,
        links: activity?.content?.overview_content?.[0].links || [],
        start_date: activity?.content?.start_date || "",
        end_date: activity?.content?.end_date || "",
        location: activity?.content?.location || "",
        website: activity?.content?.website || "",
      };
    }
  });
  return carouselItems.filter((elem) => {
    return typeof elem === "object";
  });
};

export const getOverviewItems = (pageType: string, blok: any): CarouselCard[] => {
  if (blok.card_type && blok.card_type === "comparison-card" && blok.comparison_cards) {
    const mappedItems: CarouselCard[] = blok.comparison_cards.map((item: ComparisonCardStoryblok) => {
      return {
        name: item.title,
        comparisonCardContent: item,
      };
    });
    return mappedItems;
  }

  let activityKey: carouselType;
  // console.log("pageType", pageType);
  if (pageType === "news") {
    activityKey = "news_items";
  } else if (pageType === "activities") {
    activityKey = "activity_items";
  } else if (pageType === "systems") {
    activityKey = "system_items";
  } else if (pageType === "events") {
    activityKey = "events_items";
  } else if (pageType === "adventure") {
    activityKey = "adventure_items";
  } else if (pageType === "support") {
    activityKey = "support_items";
  } else if (pageType === "about") {
    activityKey = "about_items";
  } else if (pageType === "dealers") {
    activityKey = "dealers_items";
  } else if (pageType === "page") {
    activityKey = "page_items";
  } else {
    activityKey = undefined;
  }

  // console.log(activityKey, "activities");

  let carouselItems: CarouselCard[] = [];

  if (activityKey && blok[activityKey]) {
    // console.log("activityKey", activityKey);
    // console.log("blok value", blok[activityKey]);
    carouselItems = blok[activityKey]?.map((activity: OverviewContentStoryblok) => {
      if (typeof activity === "string") {
        return;
      }
      // console.log("activity", activity);

      if (activity?.content?.overview_content && activity?.content?.overview_content?.length > 0) {
        // console.log("activity inside", activity);

        let img = activity?.content?.overview_content[0].featured_image || [];
        return {
          name: activity?.name || "",
          image: Array.isArray(img) && img?.length > 0 ? img[0] : null,
          cta_text: activity?.content?.overview_content[0].cta_text?.replace("%name", activity.name) || "",
          url: getUrl(activity.full_slug),
          published_at: activity?.published_at || "",
          tags: activity?.tag_list || [],
          subtitle: activity?.content?.overview_content?.[0].excerpt || "",
          has_icon: activity?.content?.overview_content?.[0].has_icon || false,
          links: activity?.content?.overview_content?.[0].links || [],
          start_date: activity?.content?.start_date || "",
          end_date: activity?.content?.end_date || "",
          location: activity?.content?.location || "",
          website: activity?.content?.website || "",
        };
      }
    });
  }

  // console.log("*************", carouselItems);

  return carouselItems.filter((elem) => {
    return typeof elem === "object";
  });
};
