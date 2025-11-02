import emblaCarousel from "./carousel";

import { updateLazyImages } from "./modules/lazyLoadImages.js";
import lazyLoadModule from "./utils/loaders/moduleLoader.js";

const findHTML = document.querySelector("html");

emblaCarousel();

if (findHTML) {
  findHTML.classList.remove("no-js");
  findHTML.classList.add("js");

  const loadFile = async function (moduleFileName: string) {
    const loader = await import(/* webpackChunkName: "[request]" */ `./modules/${moduleFileName}.ts`);
    return loader;
  };

  document.addEventListener("DOMContentLoaded", function () {
    lazyLoadModule("alpineComponents", 20, {}).then(() => {
      updateLazyImages();
    });
    lazyLoadModule("lazyLoadImages", 10, {}).then(() => {});

    setTimeout(() => {
      updateLazyImages();
    }, 10000);
  });
}

// Accept HMR as per: https://vitejs.dev/guide/api-hmr.html
if (import.meta.hot) {
  // HMR code
  import.meta.hot.accept();
}
