import type { APIResponse } from "~/types/api";

let baseUrl = import.meta.env.PUBLIC_BASE_API_URL;
let locationUrl = import.meta.env.PUBLIC_LOCATION_API_URL;
let locationToken = import.meta.env.PUBLIC_LOCATION_KEY;
if (baseUrl?.endsWith("/")) {
  // Remove the trailing "/" and update the variable
  baseUrl = baseUrl.slice(0, -1);
}

const languageCode = import.meta.env.PUBLIC_LANGUAGE_CODE;

const token = undefined;

const defaultParams = new URLSearchParams({
  language_code: languageCode,
});

async function getData<T>(url: string = "", params?: URLSearchParams, headers?: HeadersInit): Promise<APIResponse<T>> {
  try {
    // Merge defaultParams with user-provided params
    const mergedParams = new URLSearchParams();
    if (params) {
      params.forEach((value, key) => {
        mergedParams.set(key, value);
      });
    }
    const response = await fetch(`${baseUrl}${url}${params ? "?" : ""}${mergedParams.toString()}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(headers ? headers : {}),
      },
    });
    const res = await response.json();
    return res;
  } catch (e: any) {
    return { error: true, errors: e };
  }
}

async function getLocationData<T>(headers?: HeadersInit) {
  try {
    const response = await fetch(`${locationUrl}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": `${locationToken}`,
        "Access-Control-Allow-Origin": "*",
      },
    });
    const res = await response.json();
    return res;
  } catch (e: any) {
    return { error: true, errors: e };
  }
}

export { getData, getLocationData };
