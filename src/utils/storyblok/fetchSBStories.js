import { storyblokInit, apiPlugin } from "@storyblok/js";
export const getStories = async (token, contentRegion, options) => {
  // !todo storyblok token is exposed to the client side as recommended
  // this was added to handle certain senarios where storyblok fetch
  // was not working inside of AWS environment

  const { storyblokApi } = storyblokInit({
    startsWith: contentRegion + "/",
    accessToken: token,
    apiOptions: {
      region: "ap",
    },
    use: [apiPlugin],
  });

  const stories_page_request = await storyblokApi.get("cdn/stories", {
    ...options,
  });

  return stories_page_request;
};

export const getNewsStories = async (token, contentRegion, options) => {
  // !todo storyblok token is exposed to the client side as recommended
  // this was added to handle certain senarios where storyblok fetch
  // was not working inside of AWS environment

  const { storyblokApi } = storyblokInit({
    startsWith: contentRegion + "/",
    accessToken: token,
    apiOptions: {
      region: "ap",
    },
    use: [apiPlugin],
  });

  const stories_page_request = await storyblokApi.get("cdn/stories", {
    ...options,
  });

  return stories_page_request;
};
