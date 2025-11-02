"use strict";

/**
 * Ensures the given URL ends with a trailing slash, handling parameters.
 *
 * @param {string} url - The URL to process.
 * @returns {string} - The URL with a trailing slash before query or fragment.
 */
function ensureTrailingSlash(url) {
  if (!url) return ""; // If the URL is undefined or null, return an empty string.

  // Split the URL into its base part (the path) and any query/fragment part (if any)
  const [baseUrl, queryFragment] = url.split(/(?=[?#])/);

  // If the base URL already ends with a trailing slash, return the URL as is
  if (baseUrl.endsWith("/")) {
    return url;
  }

  // Otherwise, add a trailing slash before any query or fragment
  const urlWithSlash = baseUrl + "/" + (queryFragment || "");

  return urlWithSlash;
}

function appendQuerystring(querystring) {
  if (querystring) {
    return `?${querystring}`;
  } else {
    return "";
  }
}

/**
 * Normalizes the base URL by stripping off any query or fragment part for comparison.
 *
 * @param {string} url - The URL to process.
 * @returns {string} - The base URL (path) without any query or fragment part.
 */
function getBaseUrl(url) {
  if (!url) return ""; // If the URL is undefined or null, return an empty string.

  // Split at the first occurrence of '?' or '#' to get the base URL
  const [baseUrl] = url.split(/(?=[?#])/);
  return baseUrl;
}

/**
 * Checks if the URL corresponds to a file (based on the presence of a period)
 *
 * @param {string} uri - The URI to check.
 * @returns {boolean} - True if it's likely a file URL, false otherwise.
 */
function isFileUrl(uri) {
  // Check if the URL contains a period (`.`) and is not just a directory
  return uri.includes(".") && !uri.endsWith("/");
}

/**
 * Finds a redirect match in the redirect list by comparing only base URLs.
 *
 * @param {string} path - The requested path.
 * @param {Array<Object>} redirects - List of redirect objects.
 * @returns {Object|null} - Matched redirect object or null if no match.
 */
function findRedirect(path, redirects) {
  if (!path) return null; // If the requested path is undefined or null, return null.

  // Normalize the requested path by ensuring it ends with a trailing slash
  const normalizedRequestedPath = ensureTrailingSlash(path);
  console.log("normalizedRequestedPath", normalizedRequestedPath);

  // Iterate through each redirect rule and check if the 'from' path matches the requested path
  for (let redirect of redirects) {
    // Ensure the redirect has 'from' and 'to' values defined
    if (!redirect || !redirect.from || !redirect.to) {
      continue; // Skip invalid redirects
    }

    // Normalize the 'from' path of the redirect rule to ensure it ends with a trailing slash
    const normalizedRedirectFrom = ensureTrailingSlash(redirect.from);
    console.log("normalizedRedirectFrom", normalizedRedirectFrom);

    // Compare only the base URLs (ignoring query and fragment)
    const baseRequestedPath = getBaseUrl(normalizedRequestedPath);
    const baseRedirectFrom = getBaseUrl(normalizedRedirectFrom);
    // console.log("baseRequestedPath", baseRequestedPath);
    // console.log("baseRedirectFrom", baseRedirectFrom);

    // Compare the base URL of the requested path with the base URL of the 'from' path of the redirect
    if (baseRequestedPath === baseRedirectFrom) {
      console.log("match", redirect);
      return redirect; // Return the first matching redirect
    }
  }

  // If no match was found, return null
  return null;
}

/**
 * Lambda@Edge handler function to process requests.
 * Normalizes the URL to include a trailing slash and processes redirects.
 *
 * @param {Object} event - AWS Lambda event.
 * @returns {Object} - Modified CloudFront request or response.
 */
const redirectsStatic = require("./redirects.json");

exports.handler = async (event) => {
  const request = event.Records[0].cf.request;
  //   const host = request.headers.host && request.headers.host[0].value; // Ensure host exists

  //   if (!host) {
  //     return {
  //       status: "400",
  //       statusDescription: "Bad Request",
  //       body: "Host header is missing.",
  //     };
  //   }

  const redirects = redirectsStatic;
  const originalUri = request.uri;
  console.log("originalUri", originalUri);

  // Check if the URL is a file URL, if so, return the original request without redirection
  console.log("isFileUrl:", isFileUrl(originalUri));
  if (isFileUrl(originalUri)) {
    console.log("File URL detected, returning original request");
    return request;
  }

  const querystring = request.querystring;
  console.log("querystring", querystring);
  const normalizedUri = ensureTrailingSlash(originalUri);
  console.log("normalizedUri", normalizedUri);

  // Check for redirects
  const redirect = findRedirect(normalizedUri, redirects);
  if (redirect) {
    return {
      status: redirect.status.toString(),
      statusDescription: "Redirect",
      headers: {
        location: [
          {
            key: "Location",
            value: `${ensureTrailingSlash(redirect.to)}${appendQuerystring(querystring)}`,
            // value: `${redirect.to}${getQueryFragments(originalUri)}`,
          },
        ],
      },
    };
  }

  // Ensure trailing slash and redirect if needed
  if (originalUri !== normalizedUri) {
    return {
      status: "301",
      statusDescription: "Moved Permanently",
      headers: {
        location: [
          {
            key: "Location",
            value: `${normalizedUri}${appendQuerystring(querystring)}`,
          },
        ],
      },
    };
  }

  // Return the original request if no redirect is required
  return request;
};
