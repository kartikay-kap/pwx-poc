/* eslint-disable prettier/prettier */
// ES6
import collapse from "@alpinejs/collapse";
import focus from "@alpinejs/focus";
import { initComponents, loadAlpine } from "../utils/loaders/alpineLoader.js";
import { currentPool } from "../stores/currentPool.store.js";
import { dataLayerStore } from "../stores/dataLayer.store.js";
import { recentlyViewedProducts } from "../stores/recentlyViewedProducts.store.js";
const init = () => {
  const myPromise = new Promise((resolve, reject) => {
    loadAlpine().then(() => {
      currentPool();
      recentlyViewedProducts();
      dataLayerStore();
      /**
       * Load all components
       */
      initComponents([
        "alpine-accordion",
        "alpine-external-carousel",
        "alpine-video-modal",
        "alpine-locationSearch",
        "alpine-header",
        "alpine-readMore",
        "alpine-job-filter",
        "alpine-dropdown",
        "alpine-show-more",
        "alpine-secondary-nav",
        "alpine-filter",
        "alpine-pool-calculator",
        "alpine-productDetails",
        "alpine-third-party",
        "alpine-productRelated",
        "alpine-find-a-pool",
        "alpine-user-distance-franchise",
        "alpine-modal",
        "alpine-search",
        "alpine-searchPage",
        "alpine-back-to-top",
        "alpine-popularProducts",
        "alpine-loadmore-filter",
        "alpine-promotionProducts",
        "alpine-geolocation-popup",

        "alpine-video",
        "alpine-lightbox",
        "alpine-trigger-datalayer",
      ]).then(() => {
        window.Alpine.plugin(focus);
        window.Alpine.plugin(collapse);
        window.Alpine.start();
      });
    });
  });
  return myPromise;
};
export { init };
