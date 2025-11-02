export const isKeyNotEmpty = <T, U extends keyof T>(obj: T, key: U) => {
  if (!obj) {
    return false;
  }
  if (Object.hasOwn(obj, key)) {
    const { [key]: value } = obj;

    if (typeof value === "string") {
      return value.trim() !== "";
    } else if (Array.isArray(value)) {
      return value.length > 0;
    } else if (typeof value === "object" && value !== null) {
      return Object.keys(value).length > 0;
    } else if (typeof value === "boolean") {
      return value;
    } else if (typeof value === "number") {
      return true;
    }
  }

  return false;
};

export const isValueNotEmpty = (value: any) => {
  return value !== null && value !== undefined && !(typeof value === "string" && value.trim() === "");
};

export const isCmsContentNotEmpty = (contentRenderer: any) => {
  if (!!contentRenderer && typeof contentRenderer === "string") return true;

  if (!contentRenderer?.content || !Array.isArray(contentRenderer?.content)) return false;

  if (!contentRenderer?.content?.[0]) return false;

  if (!contentRenderer?.content[0]?.content) return false;

  return true;
};
