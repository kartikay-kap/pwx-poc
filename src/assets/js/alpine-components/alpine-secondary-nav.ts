import type { Alpine } from "alpinejs";

export function secondaryNav(config: any, Alpine: Alpine) {
  return {
    open: false,
    navBreakpoint: 1024,
    windowSize: window.innerWidth,

    toggle() {
      const findHeaderText = this.$root.querySelector(".js-header-text");
      const findHeaderCTA = this.$root.querySelector(".js-header-cta");

      this.open = !this.open;

      if (findHeaderText && this.isMobile()) {
        this.open ? findHeaderText.classList.add("!block") : findHeaderText.classList.remove("!block");
      }
      if (findHeaderCTA && this.isMobile()) {
        this.open ? findHeaderCTA.classList.add("!hidden") : findHeaderCTA.classList.remove("!hidden");
      }
    },

    isMobile() {
      this.windowSize = window.innerWidth;
      return this.windowSize < this.navBreakpoint;
    },
  };
}
