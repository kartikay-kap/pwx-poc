import type { StoryblokStory } from "storyblok-generate-ts";

export type ApiStoryResponse<T> = {
  data: {
    story: StoryblokStory<T>;
  };
};

export type Error = {
  code: string;
  status: number;
  detail: string;
};

export type APIResponse<T> = {
  error?: any;
  errors?: Error[];
  data?: T;
};
