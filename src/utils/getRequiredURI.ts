const addTrailingSlash = (str) => {
  // Check if the string starts with "http://" or "https://"
  const isHttpOrHttps = /^https?:\/\//.test(str);

  const isTel = str.includes("tel:");

  // Add trailing slash if not starting with "http://" or "https://"
  let result = isHttpOrHttps ? str.replace(/\/$/, "") + "/" : "/" + str.replace(/^\/|\/$/g, "") + "/";

  // Replace consecutive double trailing slashes with a single trailing slash
  result = isHttpOrHttps || isTel ? result : result.replace(/\/{2,}/g, "/");

  return result;
};

export const getRequiredURI = (key: number): string => {
  let activUrl = window.location.href;

  if (activUrl === "") return "";

  let url = addTrailingSlash(activUrl);

  // Split the URL and extract the second-to-last part
  const parts = url.split("/");

  return parts[key];
  // return parts[parts.length - key];
};

export const getRequiredURIFromURL = (key: number, activUrl: string): string => {
  if (activUrl === "") return "";

  let url = addTrailingSlash(activUrl);

  // Split the URL and extract the second-to-last part
  const parts = url.split("/");

  return parts[key];
  // return parts[parts.length - key];
};

export const getRequiredURIServer = (url: string, key: number): string => {
  // Early return if the URL is empty or not provided
  if (!url) return "";

  // Ensure the URL has a trailing slash
  const formattedUrl = addTrailingSlash(url);

  // Split the URL into parts, filtering out empty segments
  const parts = formattedUrl.split("/").filter((part) => part !== "");

  // Validate the key to avoid out-of-bounds errors
  if (key < 0 || key >= parts.length) {
    throw new Error(`Invalid key: ${key}. The URL only has ${parts.length} segments.`);
  }

  // Return the desired part of the URL
  return parts[key];
};
