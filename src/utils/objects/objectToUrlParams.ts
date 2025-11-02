type QueryParamValue = string | number | boolean | string[] | null | undefined;

interface QueryParamObject {
  [key: string]: QueryParamValue;
}

export const objectToUrlParams = (obj: QueryParamObject): string => {
  return Object.entries(obj)
    .map(([key, value]) => {
      if (value === null || value === undefined) {
        return "";
      }

      // Handle array values
      if (Array.isArray(value)) {
        return `${encodeURIComponent(key)}=${value.map(encodeURIComponent).join(",")}`;
      }

      return `${encodeURIComponent(key)}=${encodeURIComponent(value.toString())}`;
    })
    .filter(Boolean)
    .join("&");
};
