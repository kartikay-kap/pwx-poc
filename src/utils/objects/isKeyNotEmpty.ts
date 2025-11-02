import type { AstroCookies } from "astro";

interface CookieOptions {
  name: string;
  value: string;
  maxAge?: number;
  path?: string;
  domain?: string;
  secure?: boolean;
  httpOnly?: boolean;
  sameSite?: "strict" | "lax" | "none";
}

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

export const isValueNotEmpty = (value: unknown): boolean => {
  if (value === null || value === undefined) {
    return false;
  }

  if (typeof value === "string" && value.trim() === "") {
    return false;
  }

  return true;
};

export function setCookie(cookies: AstroCookies, options: CookieOptions) {
  const { name, value, maxAge, path = "/", domain, secure = true, httpOnly = true, sameSite = "strict" } = options;

  cookies.set(name, value, {
    maxAge,
    path,
    domain,
    secure,
    httpOnly,
    sameSite,
  });
}

interface ArrayObject {
  component: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

export const isComponentPresent = (array: ArrayObject[], componentValue: string): ArrayObject | undefined => {
  return array.find((item) => item.component === componentValue);
};
