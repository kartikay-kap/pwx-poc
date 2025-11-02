import { useStoryblokFetchStory } from "~/utils/storyblok/fetchStoryblokStories";
const BASE_URL = import.meta.env.PUBLIC_APP_URL;

export const getUrl = (url, enableTrailingSlash = true, hasAnchor = false) => {
  if (url === "") return "";

  if (url.includes("tel:") || url.includes("mailto:")) return url;

  if (url === "/home" || url.includes("/home/")) {
    if (hasAnchor) {
      return url.replace("/home", "");
    } else {
      return url.replace("/home", "/");
    }
  }
  const addTrailingSlash = (str) => {
    // Check if the string starts with "http://" or "https://"
    const isHttpOrHttps = /^https?:\/\//.test(str);

    // Add trailing slash if not starting with "http://" or "https://"
    let result = isHttpOrHttps ? str.replace(/\/$/, "") + "/" : "/" + str.replace(/^\/|\/$/g, "") + "/";

    // Replace consecutive double trailing slashes with a single trailing slash
    result = isHttpOrHttps ? result : result.replace(/\/{2,}/g, "/");

    return result;
  };

  return !enableTrailingSlash ? url : addTrailingSlash(url);
};

export const getDomain = (url) => {
  if (!url || typeof url !== "string") {
    return null;
  }

  // Remove protocol (http:// or https://)
  let domain = url.replace(/^(https?:\/\/)?/, "");

  // Remove www. if present
  domain = domain.replace(/^www\./, "");

  // Remove everything after the domain (path, query params, hash)
  domain = domain.split("/")[0];

  // Check if there's actually a domain
  if (!domain || !domain.includes(".")) {
    return null;
  }

  return domain;
};

const getStorySlug = async (id) => {
  const params = {
    version: `${import.meta.env.STORYBLOK_VERSION}`,
    resolve_links: "url",
    find_by: "uuid",
  };

  let storySlug = "";

  await useStoryblokFetchStory(id, params)
    .then((response) => {
      if (response.data !== null) {
        if (response.data.story !== null) {
          storySlug = response.data.story.full_slug;
        } else {
          storySlug = "";
        }
      } else {
        storySlug = "";
      }
    })
    .catch((error) => {
      console.log("error", error);
    });

  return storySlug;
};

export const getNestedStoryUrl = async (data) => {
  if (data.linktype === undefined) return "";

  // console.log("data::", data);
  let url = "";

  if (data.linktype === "story" && !data.story && data.id) {
    // console.log("getting story via uuid");
    let storySlug = await getStorySlug(data.id);
    // console.log("storySlug", storySlug);
    url = storySlug;
  } else if (data.linktype === "story" && data.story && data.story.full_slug) {
    url = data.story.full_slug;
  } else if (data.linktype === "url") {
    url = data.url;
  }

  return `${getUrl(url)}`;
};

export const getLinkUrl = (data, useCachedUrl = false) => {
  if (data?.linktype === undefined) return "";

  let url = "";

  if (data.linktype === "story") {
    if (data.story) {
      // console.log(data.story.full_slug.split('/').slice(1).join('/'));
      // const slug = data.story.full_slug;

      // Remove language domain i.e. folder - au, nz, us
      const slug = data?.story.full_slug.split("/").slice(1).join("/");
      url = `/${slug}`;
    }
  } else if (data.linktype === "url") {
    url = data.url;
  } else if (data.linktype === "assets") {
    url = data.url;
  } else if (data.linktype === "email") {
    url = "mailto:" + data.email;
  } else if (data.linktype === "slug") {
    return data.url;
  } else {
    url = "";
  }

  if (data.anchor !== undefined && data.anchor !== "") {
    url = `${url}#${data.anchor}`;
    return `${getUrl(url, false)}`;
  } else if (data.linktype === "asset") {
    return `${getUrl(url, false)}`;
  } else {
    let addTrailingSlash = true;

    if (data.target === "blank") {
      const getUrlDomain = getDomain(url);

      if (getUrlDomain !== null) {
        addTrailingSlash = false;
      } else {
        addTrailingSlash = true;
      }
    } else {
      addTrailingSlash = true;
    }

    return `${getUrl(url, addTrailingSlash)}`;
  }
};

export const getAnchorId = (data) => {
  return data.anchor !== undefined && data.anchor !== "" ? data.anchor : "";
};

export const parseURL = (full_slug) => {
  // Remove any existing trailing slashes first
  const cleanHref = full_slug?.replace(/\/+$/, "");
  const slug = `${BASE_URL}${cleanHref?.split("/").slice(1).join("/")}/`;

  return slug;
};

export const getLinkTarget = (data) => {
  return data?.target ? data.target : "_self";
};

export const parseProductURL = (full_slug) => {
  if (!full_slug) return "";

  const cleanHref = full_slug.replace(/\/+$/, "");

  if (cleanHref.match(/^https?:\/\//)) {
    try {
      const urlObject = new URL(cleanHref);
      const cleanPath = urlObject.pathname.split("/").slice(2).join("/");
      return `${BASE_URL}${cleanPath}/`;
    } catch (e) {
      console.error("Invalid URL:", cleanHref);
      return cleanHref;
    }
  } else {
    const cleanPath = cleanHref.split("/").slice(1).join("/");
    return `${BASE_URL}${cleanPath}/`;
  }
};
