import type { AlpineComponent } from "alpinejs";

import EmblaCarousel, { type EmblaCarouselType } from "embla-carousel";
import { WheelGesturesPlugin } from "embla-carousel-wheel-gestures";
import { addPrevNextBtnsClickHandlers } from "../carousel/arrowButtons";
import { addDotBtnsAndClickHandlers } from "../carousel/dotsButtons";
import { addThumbBtnsClickHandlers, addToggleThumbBtnsActive } from "../carousel/thumbButton.ts";

type ExternalCarousel = AlpineComponent<{
  open: boolean;
  canScrollNext: boolean;
  canScrollPrev: boolean;
  heroDots: boolean;
  embla: EmblaCarouselType | null;
  init: () => void;
}>;

export function externalCarousel(config: { heroDots?: boolean }): ExternalCarousel {
  return <ExternalCarousel>{
    open: false,
    canScrollNext: false,
    canScrollPrev: false,
    embla: null,
    heroDots: config?.heroDots || false,
    initialCarousel() {
      const defaultOptions = { active: true, containScroll: "trimSnaps", align: "start" };
      const emblaNode = this.$root.querySelector(".js-dynamic-carousel-is-present") as HTMLElement | null;
      if (!emblaNode) {
        return;
      }
      if (!emblaNode || !emblaNode.dataset.carouselConfig) {
        return;
      }

      const configData = JSON.parse(emblaNode.dataset.carouselConfig);
      const OPTIONS = { ...defaultOptions, ...configData.carouselOptions };

      const viewportNode: HTMLElement | null = emblaNode.querySelector(".embla__viewport");
      if (!viewportNode) {
        return;
      }

      const emblaApi: EmblaCarouselType = EmblaCarousel(viewportNode, OPTIONS, [WheelGesturesPlugin()]);

      // Check for arrows and dots options
      const enableArrows = configData && configData.enableArrows !== undefined ? configData.enableArrows : false;

      // Options for dots and arrows
      // If arrow is enabled
      if (enableArrows) {
        const prevBtn: HTMLElement | null = this.$root.querySelector(".dynamic-prev");
        const nextBtn: HTMLElement | null = this.$root.querySelector(".dynamic-next");

        if (prevBtn && nextBtn) {
          const removePrevNextBtnsClickHandlers = addPrevNextBtnsClickHandlers(emblaApi, prevBtn, nextBtn);
          emblaApi.on("destroy", removePrevNextBtnsClickHandlers);
        }
      }

      emblaApi.on("init", () => {
        // console.log("container", !containerNode.getAttribute("style"));
        const findEmptyCarouselButton = document.querySelectorAll(
          '.embla__button--prev[disabled="disabled"]+span+.embla__button--next[disabled="disabled"]',
        );
        findEmptyCarouselButton.forEach((btn) => {
          if (btn.parentElement) {
            btn.parentElement?.classList.add("hidden");
          }
        });
      });

      const findDynamicAnchors: HTMLElement | null = this.$root.querySelector(".embla__dots");
      if (findDynamicAnchors) {
        addDotBtnsAndClickHandlers(emblaApi, findDynamicAnchors, this.heroDots);
      }

      const OPTIONS_THUMBS = {
        active: true,
        containScroll: "keepSnaps",
        align: "center",
        selectedClass: "",
        dragFree: true,
      };

      this.$nextTick(() => {
        const viewportNodeThumbCarousel = this.$root.querySelector(".embla-thumbs__viewport") as HTMLElement;
        if (viewportNodeThumbCarousel) {
          const emblaApiThumb = EmblaCarousel(viewportNodeThumbCarousel, OPTIONS_THUMBS);
          const removeThumbBtnsClickHandlers = addThumbBtnsClickHandlers(emblaApi, emblaApiThumb);
          const removeToggleThumbBtnsActive = addToggleThumbBtnsActive(emblaApi, emblaApiThumb);
        }
      });
    },
    init() {
      this.$nextTick(() => {
        this.initialCarousel();
      });
    },
  };
}
