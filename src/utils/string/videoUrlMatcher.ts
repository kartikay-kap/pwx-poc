type VideoType = "youtube" | "vimeo";

export type VideoParams = {
  autoplay?: "0" | "1";
  muted?: "0" | "1";
  mute?: "0" | "1";
  loop?: "0" | "1";
  controls?: "0" | "1";
};

type VideoUrlMatcher = {
  videoType: VideoType;
  videoId: string;
} | null;

// Thanks to eleventy-plugin-youtube-embed
// https://github.com/gfscott/eleventy-plugin-youtube-embed/blob/main/lib/extractMatches.js
const youtubeUrlPattern =
  /(?=(\s*))\1(?:<a [^>]*?>)??(?=(\s*))\2(?:https?:\/\/)??(?:w{3}\.)??(?:youtube\.com|youtu\.be)\/(?:watch\?v=|embed\/|shorts\/)??([A-Za-z0-9-_]{11})(?:[^\s<>]*)(?=(\s*))\4(?:<\/a>)??(?=(\s*))\5/;

// Thanks to eleventy-plugin-vimeo-embed
// https://github.com/gfscott/eleventy-plugin-vimeo-embed/blob/main/lib/extractMatches.js
const vimeoUrlPattern =
  /(?=(\s*))\1(?:<a [^>]*?>)??(?=(\s*))\2(?:https?:\/\/)??(?:w{3}\.)??(?:vimeo\.com)\/(\d{1,20})(?:[^\s<>]*)(?=(\s*))\4(?:<\/a>)??(?=(\s*))\5/;

const vimeoIdRegExp = /^\d+$/;
const youtubeIdRegExp = /^[A-Za-z0-9-_]+$/;

export const videoUrlMatcher = (videoUrl: string): VideoUrlMatcher => {
  // if videoUrl is id
  if (vimeoIdRegExp.test(videoUrl)) {
    return {
      videoType: "vimeo",
      videoId: videoUrl,
    };
  } else if (youtubeIdRegExp.test(videoUrl)) {
    return {
      videoType: "youtube",
      videoId: videoUrl,
    };
  }

  // if videoUrl is url
  const youtubeMatch = videoUrl?.match(youtubeUrlPattern);
  const vimeoMatch = videoUrl?.match(vimeoUrlPattern);

  if (!!youtubeMatch && Array.isArray(youtubeMatch) && !!youtubeMatch?.[3]) {
    return {
      videoType: "youtube",
      videoId: youtubeMatch?.[3],
    };
  } else if (!!vimeoMatch && Array.isArray(vimeoMatch) && !!vimeoMatch?.[3]) {
    return {
      videoType: "vimeo",
      videoId: vimeoMatch?.[3],
    };
  }

  return null;
};

function getParams(videoParams?: VideoParams) {
  const params = new URLSearchParams(videoParams ? videoParams : []);

  // set default video params
  if (!videoParams) {
    params.append("autoplay", "1");
    params.append("muted", "0");
  }

  return params;
}

export const extractVideoUrl = (videoUrl: string, videoParams?: VideoParams) => {
  const videoMatch = videoUrlMatcher(videoUrl);

  switch (videoMatch?.videoType) {
    case "youtube":
      return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoMatch?.videoId)}?${getParams(videoParams).toString()}`;

    case "vimeo":
      return `https://player.vimeo.com/video/${encodeURIComponent(videoMatch?.videoId)}?${getParams(videoParams).toString()}`;

    default:
      return videoUrl;
  }
};
