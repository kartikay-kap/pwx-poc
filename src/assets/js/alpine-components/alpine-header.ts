type Menu = {
  [x: string]: any;
  text: string;
  link: string;
  sub_menu?: Menu[];
};

type Config = {
  menu: Menu[];
};

import { convertVimeoUrl, convertYoutubeUrlToEmbedUrl } from "~/utils/convertYoutubeUrltoEmbeddedUrl";
import { getLinkUrl, getLinkTarget, parseURL } from "~/utils/storyblok/getLinkUrl";

export function header(config: Config, Alpine: any) {
  return {
    open: false,
    menuTitle: "",
    activeSubDrop: "",
    menu: config?.menu || [],
    navOpenDesktop: false,
    // showSearchInput: true,
    navBreakpoint: 1024,
    bodyWrapper: document.querySelector("body") as HTMLElement | null,
    mainNavSticky: false,
    windowSize: window.innerWidth,
    activeDrop: "",
    activeDropDesktop: "",
    dropdownTitle: "",
    currentTab: "",
    currentDropDesktopMenuList: [],
    subMenu: [] as Menu[],
    levelThreeMenu: [] as Menu[],
    bottomHeader: document.querySelector(".js-bottom-header") as HTMLElement | null,
    scrollbarWidth: window.innerWidth - document.documentElement.clientWidth,
    menuStack: [] as { menu: Menu[]; menuTitle: string }[],
    subMenuOpen: false,
    currentMenu: {},
    levelThreeOpen: false,
    menuOpen: false,
    firstMenuOpen: false,
    hoveredMenuItem: "",
    hoveredSubMenu: [] as Menu[],
    navOverViewContent: [],
    videoURL: "",
    levelThreeCTAText: "",
    levelThreeCTA: [],

    toggleMenu(menu: Menu) {
      this.currentMenu = menu;
      this.menuTitle = menu.menu_item ?? "";
      this.dropdownTitle = menu.dropdown_title;
      this.firstMenuOpen = false;
      this.subMenu = menu.sub_menu || [];
      this.navOverViewContent = menu.main_nav_overview_content;
      this.getVideoUrl();
    },

    getVideoUrl() {
      if (this.navOverViewContent.length > 0) {
        const overviewcontent = this.navOverViewContent[0];
        const videoType = this.navOverViewContent[0].video_type;

        if (overviewcontent.video_url && overviewcontent.video_url !== null && overviewcontent.video_url.url !== "") {
          if (videoType === "yt") {
            this.videoURL = convertYoutubeUrlToEmbedUrl(overviewcontent.video_url.url);
          } else {
            this.videoURL = convertVimeoUrl(overviewcontent.video_url.url);
          }
        }
      }
    },

    togglelevelThreeMenu(menu: Menu) {
      this.menuTitle = menu.menu_item ?? "";
      this.levelThreeOpen = true;
      this.dropdownTitle = menu.dropdown_title;
      this.subMenuOpen = false;
      this.levelThreeMenu = menu.second_sub_menu || [];
      this.levelThreeCTAText = "";
      this.levelThreeCTA = null;

      if (menu?.cta_text) {
        this.levelThreeCTAText = menu.cta_text;
      }
      if (menu?.menu_link) {
        this.levelThreeCTA = menu.menu_link;
      }
    },

    goBack() {
      if (this.levelThreeOpen) {
        this.levelThreeOpen = false;
        this.subMenuOpen = true;
        this.levelThreeMenu = [];
      } else if (this.subMenuOpen) {
        const lastMenu = this.menuStack.pop();
        this.subMenuOpen = false;
        this.firstMenuOpen = true;
        if (lastMenu) {
          this.menu = lastMenu.menu;
          this.menuTitle = lastMenu.menuTitle;
          this.subMenu = [];
        }
        this.subMenuOpen = false;
      } else {
        const lastMenu = this.menuStack.pop();
        if (lastMenu) {
          this.menu = lastMenu.menu;
          this.menuTitle = lastMenu.menuTitle;
        }
      }
    },

    openMenu(data: { menu: Menu[] }) {
      this.firstMenuOpen = !this.firstMenuOpen;
      this.open = true;
      this.menu = data.menu;
      if (this.isMobile()) {
        this.addOverflowOnBody();
      }
    },

    closeMenu() {
      this.open = false;
      this.menu = [];
      this.menuTitle = "";
      this.subMenu = [];
      this.levelThreeMenu = [];
      this.menuStack = [];
      this.subMenuOpen = false;
      this.firstMenuOpen = false;
      this.levelThreeOpen = false;
      if (this.isMobile()) {
        this.removeOverflowOnBody();
      }
      this.hideOverlay();
    },

    showOverlay() {
      const overlay = document.getElementById("nav-overlay");
      if (overlay) {
        overlay.classList.remove("opacity-0", "pointer-events-none");
        overlay.classList.add("opacity-100");
      }
    },

    hideOverlay() {
      const overlay = document.getElementById("nav-overlay");
      if (overlay) {
        overlay.classList.remove("opacity-100");
        overlay.classList.add("opacity-0", "pointer-events-none");
      }
    },

    async init() {
      this.checkwindowResize();
      this.bodyWrapper = document.querySelector("body");
      this.bottomHeader = document.querySelector(".js-bottom-header");
      window.addEventListener("scroll", this.checkHeaderPosition.bind(this));

      // Set the hovered menu item to the first item from the left column
      if (this.menu.length > 0 && this.menu[0].sub_menu && this.menu[0].sub_menu.length > 0) {
        this.hoveredMenuItem = this.menu[0].sub_menu[0].menu_item;
        this.hoveredSubMenu = this.menu[0].sub_menu[0].second_sub_menu || [];
      }
    },

    isMobile() {
      this.windowSize = window.innerWidth;
      return this.windowSize < this.navBreakpoint;
    },

    getLinkURL(obj: any) {
      if (obj) {
        return getLinkUrl(obj);
      }
      return "";
    },
    getLinkTarget(obj: any) {
      if (obj) {
        return getLinkTarget(obj);
      }
      return "";
    },

    mainNavHoverDesktop(e: Event) {
      const vm = this;
      
      if (!this.isMobile()) {
        this.navOpenDesktop = true;

        // Ensure the event target is valid
        const button = e?.currentTarget as HTMLElement | null;
        if (!button) {
          console.error("Button element is missing.");
          return;
        }

        // Safely find the closest list
        const list = button.classList.contains("js-main-list")
          ? button
          : button.closest(".js-main-list") as HTMLElement | null;

        // If list is null, exit early
        if (!list) {
          console.error("List element is missing.");
          return;
        }

        // Safely access dataset.id
        this.activeDropDesktop = list?.dataset?.id || "";
        
        // Safely query for the dropdown selector
        const selector = list.querySelector(".js-dropdown-desktop");
        const currentMiddleSelector = list
          .querySelector(".js-dropdown-desktop .js-title-selector")
          ?.textContent?.trim() || "";

        // Only update hovered menu item if it's empty
        if (this.hoveredMenuItem === "") {
          this.hoveredMenuItem = currentMiddleSelector;
        }

        if (selector) {
          selector.classList.add("js-dropdown-desktop-active");
          this.showOverlay();
        }

        // Safely handle the `currentTab` logic
        if (this.currentTab === "") {
          this.currentTab = "category-0-0";
          const lst: NodeListOf<HTMLElement> = document.querySelectorAll('.js-category-list[class*="category-0-"]');
          lst.forEach((list) => {
            list.classList.add("!block");
            const nextSibling = list?.parentElement?.nextElementSibling;
            if (nextSibling && nextSibling.classList.contains("js-category-cta")) {
              nextSibling.classList.add("!block");
            }
          });
        }
      }
    },


    mainHavLinkHoverDesktop() {
      this.hoveredMenuItem = "";
      const id = "category-0-0";
      this.currentTab = "category-0-0";
      const lst: NodeListOf<HTMLElement> = document.querySelectorAll(".js-category-list");
      for (const list of lst) {
        const dataSetId = (list as HTMLElement)?.dataset?.id;
        if (dataSetId?.substring(0, dataSetId.length - 1) === id?.substring(0, id.length - 1)) {
          list.classList.add("!block");
          if (
            list?.parentElement?.nextElementSibling &&
            list?.parentElement?.nextElementSibling?.classList.contains("js-category-cta")
          ) {
            list?.parentElement?.nextElementSibling?.classList.add("!block");
          }
        } else {
          list.classList.remove("!block");
          if (
            list?.parentElement?.nextElementSibling &&
            list?.parentElement?.nextElementSibling?.classList.contains("js-category-cta")
          ) {
            list?.parentElement?.nextElementSibling?.classList.remove("!block");
          }
        }
      }
    },

    categoryHoverDesktop(e: Event) {
      const categorySelector = e.currentTarget;
      const id = (categorySelector as HTMLElement)?.dataset?.id;
      const lst: NodeListOf<HTMLElement> = document.querySelectorAll(".js-category-list");
      for (const list of lst) {
        const dataSetId = (list as HTMLElement)?.dataset?.id;
        if (dataSetId?.substring(0, dataSetId.length - 1) === id?.substring(0, id.length - 1)) {
          list.classList.add("!block");
          if (
            list?.parentElement?.nextElementSibling &&
            list?.parentElement?.nextElementSibling?.classList.contains("js-category-cta")
          ) {
            list?.parentElement?.nextElementSibling?.classList.add("!block");
          }
        } else {
          list.classList.remove("!block");
          if (
            list?.parentElement?.nextElementSibling &&
            list?.parentElement?.nextElementSibling?.classList.contains("js-category-cta")
          ) {
            list?.parentElement?.nextElementSibling?.classList.remove("!block");
          }
        }
      }
      this.currentTab = id ?? "";

      // Set the hovered menu item
      const titleSelector =
        (categorySelector as HTMLElement)?.querySelector(".js-title-selector")?.textContent?.trim() || "";
      this.hoveredMenuItem = titleSelector ?? "";
    },

    categoryHoverOutDesktop(e: Event) {
      const categorySelector = e.currentTarget;
      const id = (categorySelector as HTMLElement)?.dataset?.id;
      const list = document.querySelector(".js-category-list." + id);
      if ((list as HTMLElement)?.dataset?.id === id) {
        if (list) {
          list.classList.remove("!block");
        }
      }
    },

    mainNavHoverOutDesktop(e: Event) {
      const vm = this;
      if (!vm.isMobile()) {
        vm.navOpenDesktop = false;
        document.documentElement.style.paddingRight = `0px`;
        vm.removeOverflowOnBody();

        if (vm.bottomHeader) {
          vm.bottomHeader.style.right = `0px`;
        }
        vm.activeDropDesktop = "";
        const button = e?.currentTarget;
        const list = (button as HTMLElement)?.classList.contains("js-main-list")
          ? button
          : (button as HTMLElement).closest(".js-main-list");
        const dataId = (list as HTMLElement)?.dataset?.id;
        setTimeout(function () {
          if (!vm.navOpenDesktop || vm.activeDropDesktop !== dataId) {
            const selector = (list as HTMLElement)?.querySelector(".js-dropdown-desktop");
            if (selector) {
              selector.classList.remove("js-dropdown-desktop-active");
            }

            vm.activeSubDrop = "";
          }
        }, 100);
        this.hideOverlay();
      }
    },

    updateEquipmentAndInstallation(subItems: Menu[]) {
      this.subMenu = subItems;
    },

    checkwindowResize() {
      if (this.isMobile()) {
        // this.activeDrop = "";
        // this.removeOverflowOnBody();
      } else {
        this.activeDrop = "";
        // this.showSearchInput = true;
        this.removeOverflowOnBody();
      }
    },

    checkHeaderPosition() {
      const findSecondaryNav = document.querySelector(".js-secondary-nav") as HTMLElement;
      const windowScrollPosition: number = window.scrollY;
      const topHeaderElement = document.querySelector(".js-top-header") as HTMLElement;
      const topHeaderHeight: number = topHeaderElement?.offsetHeight ?? 0;
      const bottomHeaderElement = document.querySelector(".js-bottom-header") as HTMLElement;
      const bottomHeaderHeight: number = bottomHeaderElement?.offsetHeight ?? 0;
      const alertElement = document.querySelector(".js-site-alert") as HTMLElement;
      const alertHeight: number = alertElement?.offsetHeight ?? 0;

      // secondary nav logic to hide primary
      if (findSecondaryNav) {
        // calculate if it should stick for secondary nav
        const scrollThreshold = topHeaderHeight + alertHeight + bottomHeaderHeight;
        const shouldStick = windowScrollPosition > scrollThreshold;
        this.mainNavSticky = false;
        if (shouldStick) {
          findSecondaryNav.classList.add(..."!fixed js-secondary-nav-sticky".split(" "));
        } else {
          findSecondaryNav.classList.remove(..."!fixed js-secondary-nav-sticky".split(" "));
        }
      } else {
        // console.log("no secondary nav");
        // calculate if it should stick for primary nav
        const scrollThreshold = topHeaderHeight + alertHeight;
        const shouldStick = windowScrollPosition > scrollThreshold;
        this.mainNavSticky = shouldStick;
      }
      if (this.mainNavSticky) {
        if (this.isMobile()) {
          // this.showSearchInput = false;
        }
      }
    },

    addOverflowOnBody() {
      this.bodyWrapper?.classList.add("overflow-hidden");
      this.bodyWrapper?.classList.add("device-overflow");
      document.documentElement.style.paddingRight = `${this.scrollbarWidth}px`;
    },

    removeOverflowOnBody() {
      this.bodyWrapper?.classList.remove("overflow-hidden");
      this.bodyWrapper?.classList.remove("device-overflow");
      document.documentElement.style.paddingRight = `0px`;
    },

    // toggleSearchBar() {
    //   this.showSearchInput = !this.showSearchInput;
    // },
  };
}
