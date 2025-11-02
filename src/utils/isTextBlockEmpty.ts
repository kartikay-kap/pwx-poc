import type { TextBlockNormalStoryblok } from "component-types-sb";
import { isCmsContentEmpty } from "./isCmsContentEmpty";

export const isTextBlockEmpty = (blok: TextBlockNormalStoryblok): boolean => {
  const subtitleContentExist = !!blok.subtitle && isCmsContentEmpty(blok.subtitle);
  const contentContentExist = !!blok.content && isCmsContentEmpty(blok.content);

  return (
    (!!blok.top_image && blok.top_image.length > 0) ||
    !!blok.title ||
    subtitleContentExist ||
    contentContentExist ||
    (!!blok?.cta_links && blok.cta_links?.length > 0)
  );
};
