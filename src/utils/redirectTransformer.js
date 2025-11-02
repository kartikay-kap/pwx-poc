import fs from "fs";

/**
 * Transforms redirect JSON data into Astro config format
 * @param {string} jsonPath - Path to the redirects JSON file
 * @returns {Array} - Transformed redirects array
 */
export function transformRedirectsWithValidation(jsonPath) {
  try {
    const rawData = fs.readFileSync(jsonPath, "utf8");
    const redirects = JSON.parse(rawData);

    // Validate the data structure
    if (!Array.isArray(redirects)) {
      throw new Error("Redirects must be an array");
    }

    return redirects.reduce((acc, redirect, index) => {
      // Validate required fields
      if (!redirect.from || !redirect.to || !redirect.status) {
        throw new Error(`Missing required fields in redirect at index ${index}`);
      }

      // Validate status code
      if (![301, 302, 303, 307, 308].includes(redirect.status)) {
        throw new Error(`Invalid status code ${redirect.status} at index ${index}`);
      }

      return {
        ...acc,
        [redirect.from]: {
          status: redirect.status,
          destination: redirect.to,
        },
      };
    }, {});
  } catch (error) {
    console.error("Error transforming redirects:", error);
    throw error;
  }
}
