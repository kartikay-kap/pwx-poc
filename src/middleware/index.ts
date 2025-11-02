import type { APIContext } from "astro";

export function onRequest(context: APIContext, next: Function) {
  // intercept data from a request
  // optionally, modify the properties in `locals`
  context.locals.token = "Correct Token";
  // return a Response or the result of calling `next()`
  return next();
}
