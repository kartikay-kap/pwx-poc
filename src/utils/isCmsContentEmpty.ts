import type { RichtextStoryblok } from "component-types-sb";

export const isCmsContentEmpty = (contentRenderer: RichtextStoryblok) => {
  if (!contentRenderer?.content || !Array.isArray(contentRenderer?.content)) return false;

  if (!contentRenderer?.content?.[0]) return false;

  if (!contentRenderer?.content[0]?.content) return false;

  return true;
};
