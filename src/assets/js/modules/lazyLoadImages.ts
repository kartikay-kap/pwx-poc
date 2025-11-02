// import { doc } from 'prettier';
import LazyLoad from "vanilla-lazyload";
const init = () => {
  const myPromise = new Promise<void>((resolve, reject) => {
    // LAZYLOAD images
    const lazyload = new LazyLoad({
      // use_native: true,
      elements_selector: ".js-lazy-media",
      callback_loaded: (el) => {
        if (el.parentElement && el.parentElement.classList.contains("img-container") && el.parentElement) {
          el.parentElement.classList.remove("img-container");
          el.parentElement.style.display = "inline";
        }
      },
    });
    resolve();
  });
  return myPromise;
};

const updateLazyImages = () => {
  const myPromise = new Promise<void>((resolve, reject) => {
    // LAZYLOAD images
    const lazyload = new LazyLoad({
      // use_native: true,
      elements_selector: ".js-lazy-media:not(.loaded)",
      callback_loaded: (el) => {
        if (el.parentElement && el.parentElement.classList.contains("img-container")) {
          el.parentElement.classList.remove("img-container");
        }
      },
    });
    resolve();
  });
  return myPromise;
};
export { init, updateLazyImages };
