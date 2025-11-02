import { getIframeScale } from "~/utils/getIframeScale";

import type { AlpineComponent } from "alpinejs";

type Config = { loadInMobile: boolean; src: string; aspectRatio: string | number; imageSelector: string };

type AlpineVideo = AlpineComponent<{
  loadInMobile: boolean;
  videoSrc: string;
  aspectRatio: string | number;
  imageSelector: string;

  init: () => void;
  handleIframe: () => void;
}>;

export function videoIframe(config: Config) {
  return <AlpineVideo>{
    loadInMobile: config.loadInMobile || true,
    videoSrc: config.src || "",
    aspectRatio: config.aspectRatio || "16/9",
    imageSelector: config.imageSelector,

    init() {
      // const vm = this;
      // vm.handleIframe();

      // window.addEventListener('load', () => {
      //   vm.handleIframe();
      // });

      this.handleIframe();
    },

    handleIframe() {
      if (this.loadInMobile) {
        const element = this.$el;
        const iframe = this.$refs.videoIframe;

        const containerWidth = element.offsetWidth;
        const containerHeight = element.offsetHeight;

        const scale = getIframeScale(containerWidth, containerHeight, this.aspectRatio);

        if (this.videoSrc !== "") {
          const parentWrapper = element.parentElement;
          const image = parentWrapper ? parentWrapper.querySelector(this?.imageSelector) : null;

          iframe.setAttribute("src", this.videoSrc);
          iframe.style.transform = `scale(${scale})`;

          setTimeout(() => {
            iframe.style.display = "block";
          }, 1000);

          setTimeout(() => {
            if (image) {
              (image as HTMLElement).style.opacity = "0";
            }
          }, 1010);
        }
      }
    },
  };
}
