import EmblaCarousel, { type EmblaCarouselType, type EmblaOptionsType } from "embla-carousel";
import { WheelGesturesPlugin } from "embla-carousel-wheel-gestures";
import { addThumbBtnsClickHandlers, addToggleThumbBtnsActive } from "./thumbButton.ts";
import { addPrevNextBtnsClickHandlers } from "./arrowButtons.ts";
import { addDotBtnsAndClickHandlers } from "./dotsButtons";

const defaultOptions = { active: true, containScroll: "trimSnaps", align: "start" };

export default function emblaCarousel() {
  const emblaNodes: HTMLElement[] = Array.from(document.querySelectorAll(".js-carousel-is-present"));
  emblaNodes.forEach((emblaNode: HTMLElement) => {
    if (!emblaNode.dataset.carouselConfig) {
      return;
    }
    const configData = JSON.parse(emblaNode.dataset.carouselConfig);
    const OPTIONS = { ...defaultOptions, ...configData.carouselOptions };

    const viewportNode: HTMLElement | null = emblaNode.querySelector(".embla__viewport");
    if (!viewportNode) {
      return;
    }
    const containerNode = viewportNode.querySelector(".embla__container");
    const emblaApi: EmblaCarouselType = EmblaCarousel(viewportNode, OPTIONS, [WheelGesturesPlugin()]);

    // console.log(emblaApi);

    // check if snaps/cards fit in the container , if yes set carousel active to false(unscrollable) else true(scrollable)
    const toggleActiveWhenScrollable = () => {
      const isScrollable = emblaApi.internalEngine().scrollSnaps.length > 1;

      // console.log("check", isScrollable);
      emblaApi.reInit({ ...OPTIONS, active: isScrollable });
    };

    emblaApi.on("resize", toggleActiveWhenScrollable);
    toggleActiveWhenScrollable();

    // Check for arrows and dots options
    const enableArrows = configData && configData.enableArrows !== undefined ? configData.enableArrows : false;
    const enableDots = configData && configData.enableDots !== undefined ? configData.enableDots : false;
    const enableThumb = configData && configData.enableThumb !== undefined ? configData.enableThumb : false;

    // Options for dots and arrows
    // If arrow is enabled
    if (enableArrows) {
      const prevBtn: HTMLElement | null = emblaNode.querySelector(".embla__button--prev");
      const nextBtn: HTMLElement | null = emblaNode.querySelector(".embla__button--next");

      if (prevBtn && nextBtn) {
        const removePrevNextBtnsClickHandlers = addPrevNextBtnsClickHandlers(emblaApi, prevBtn, nextBtn);
        emblaApi.on("destroy", removePrevNextBtnsClickHandlers);
      }
    }

    if (enableDots) {
      const dotsNode: HTMLElement | null = emblaNode.querySelector(".embla__dots");

      if (dotsNode) {
        const removeDotBtnsAndClickHandlers = addDotBtnsAndClickHandlers(emblaApi, dotsNode);
        emblaApi.on("destroy", removeDotBtnsAndClickHandlers);
      }
    }

    if (enableThumb) {
      const OPTIONS_THUMBS: EmblaOptionsType = {
        containScroll: "keepSnaps",
        dragFree: true,
        breakpoints: {},
      };

      const viewportNodeThumbCarousel = <HTMLElement>document.querySelector(".embla-thumbs__viewport");

      const emblaApiThumb = EmblaCarousel(viewportNodeThumbCarousel, OPTIONS_THUMBS);
      const removeThumbBtnsClickHandlers = addThumbBtnsClickHandlers(emblaApi, emblaApiThumb);
      const removeToggleThumbBtnsActive = addToggleThumbBtnsActive(emblaApi, emblaApiThumb);
      emblaApi.on("destroy", removeThumbBtnsClickHandlers).on("destroy", removeToggleThumbBtnsActive);
      emblaApiThumb.on("destroy", removeThumbBtnsClickHandlers).on("destroy", removeToggleThumbBtnsActive);
    }

    emblaApi.on("init", () => {
      // console.log("container", !containerNode.getAttribute("style"));
      const findEmptyCarouselButton = emblaNode.querySelectorAll(
        '.embla__button--prev[disabled="disabled"]+span+.embla__button--next[disabled="disabled"]',
      );
      findEmptyCarouselButton.forEach((btn) => {
        if (btn.parentElement) {
          btn.parentElement?.classList.add("hidden");
        }
      });
      if (findEmptyCarouselButton.length === 0) {
        const wrapper = emblaNode.querySelector(".js-embla-button-wrapper");
        if (wrapper) {
          wrapper.classList.remove("hidden");
        }
      }
    });

    emblaApi.on("reInit", () => {
      // console.log("container", !containerNode.getAttribute("style"));
      const findEmptyCarouselButton = emblaNode.querySelectorAll(
        '.embla__button--prev[disabled="disabled"]+span+.embla__button--next[disabled="disabled"]',
      );
      findEmptyCarouselButton.forEach((btn) => {
        if (btn.parentElement) {
          btn.parentElement?.classList.add("hidden");
        }
      });
      if (findEmptyCarouselButton.length === 0) {
        const wrapper = emblaNode.querySelector(".js-embla-button-wrapper");
        if (wrapper) {
          wrapper.classList.remove("hidden");
        }
      }
    });

    return emblaApi;
  });
}
