import { format } from "date-fns";
import { storyblokInit, apiPlugin } from "@storyblok/js";
import { getStories } from "~/utils/storyblok/fetchSBStories";
import { getRelations } from "~/utils/storyblok/getRelations";

const appURL = import.meta.env.PUBLIC_APP_URL;
// console.log("contentVersion",appURL);

export function jobFilter(config: any) {
  return {
    openFilterOnMobile: false,
    openDropdown: 0,

    currentPage: config?.page || 1,
    perPage: config?.perPage || 6,
    totalPages: Math.ceil(config?.totalNoOfArticle / config?.perPage),
    totalNoOfArticle: config?.totalNoOfArticle || 0,
    isLoading: false,
    filteredStories: [],
    excludingIDs: config.excluding_ids || 0,
    token: config.token,

    formData: {
      position: [],
      location: [],
      careerType: [],
      employmentType: [],
    },

    init() {
      this.checkwindowResize();
      this.callApi();
    },

    toggleDrop(index: number) {
      if (this.openDropdown === index) {
        this.openDropdown = 0;
      } else {
        this.openDropdown = index;
      }
    },

    deactivateDrop() {
      this.openDropdown = 0;
    },

    toggleFilter() {
      this.openFilterOnMobile = !this.openFilterOnMobile;
      this.openFilterOnMobile ? this.addOverflowOnBody() : this.removeOverFlowOnBody();
    },

    closeFilter() {
      this.openFilterOnMobile = false;
      this.removeOverFlowOnBody();
      this.applyAllFilter();
    },

    addOverflowOnBody() {
      const bodyWrapper = document.querySelector("body");
      if (bodyWrapper) {
        bodyWrapper.classList.add("overflow-hidden");
        bodyWrapper?.classList.add("device-overflow");
      }
    },

    removeOverFlowOnBody() {
      const bodyWrapper = document.querySelector("body");
      if (bodyWrapper?.classList.contains("overflow-hidden")) {
        bodyWrapper.classList.remove("overflow-hidden");
        bodyWrapper?.classList.remove("device-overflow");
      }
    },

    isMobile() {
      const windowSize = window.innerWidth;
      return windowSize < 768 ? true : false;
    },

    checkwindowResize() {
      this.openFilterOnMobile = this.isMobile() ? false : true;
    },

    applyFilter() {
      this.currentPage = 1;
      this.callApi();
    },

    applyAllFilter() {
      this.currentPage = 1;
      this.callApi();
      this.toggleFilter();
    },

    clearAllFilter() {
      this.formData.position = [];
      this.formData.location = [];
      this.formData.careerType = [];
      this.formData.employmentType = [];
      this.toggleFilter();
    },

    async callApi() {
      this.isLoading = true;

      const token = this.tk; // this comes from the main x-data
      const contentRegion = this.contentRegion; // this comes from the main x-data
      const version = this.sbVersion; // this comes from the main x-data

      let parameters = {
        starts_with: config?.startsWith?.toString() || `${contentRegion}/careers/current-opportunities/`,
        version: config?.version,
        per_page: config?.perPage?.toString() || "",
        page: this.currentPage?.toString(),
        excluding_ids: this.excludingIDs?.toString() || "",
        filter_query: {},
        resolve_relations: getRelations(),
      };

      if (Array.isArray(this?.formData?.position) && this?.formData?.position.length > 0) {
        parameters.filter_query.position = {
          in: this?.formData?.position.toString() || "",
        };
      }
      if (Array.isArray(this?.formData?.location) && this?.formData?.location.length > 0) {
        parameters.filter_query.location = {
          in: this?.formData?.location.toString() || "",
        };
      }
      if (Array.isArray(this?.formData?.careerType) && this?.formData?.careerType.length > 0) {
        parameters.filter_query.role_type = {
          in: this?.formData?.careerType.toString() || "",
        };
      }
      if (Array.isArray(this?.formData?.employmentType) && this?.formData?.employmentType.length > 0) {
        parameters.filter_query.employment_type = {
          in: this?.formData?.employmentType.toString() || "",
        };
      }

      try {
        const fetchStories = await getStories(token, contentRegion, parameters);
        const fullResponse = fetchStories;

        const { data } = fullResponse;

        this.changePagination(fullResponse.total);

        if (data?.stories) {
          this.filteredStories = data.stories;
          console.log("jobs", this.filteredStories);
        }
      } catch (error) {
        console.error("Error fetching more stories:", error);
      } finally {
        this.isLoading = false; // Reset isLoading state
      }
    },

    get reCalculatePaginationButtons() {
      const pages = [];

      if (this.totalPages < 5) {
        for (let i = 1; i <= this.totalPages; i++) {
          pages.push(i);
        }
        return pages;
      }

      // Always show first page
      pages.push(1);

      if (this.currentPage <= 3) {
        // Near the start: show first 4 pages
        pages.push(2, 3, 4);
        if (this.totalPages > 5) pages.push("...");
      } else if (this.currentPage >= this.totalPages - 2) {
        // Near the end: show first page + ellipsis + last 4 pages
        pages.push("...");
        pages.push(this.totalPages - 3, this.totalPages - 2, this.totalPages - 1);
      } else {
        // In the middle: show first + ellipsis + previous,current,next + ellipsis + last
        pages.push("...");
        pages.push(this.currentPage - 1, this.currentPage, this.currentPage + 1);
        pages.push("...");
      }

      // Always show last page
      if (this.totalPages > 1) {
        pages.push(this.totalPages);
      }

      return pages; // Remove any duplicates
    },

    changePagination(total: number) {
      this.totalNoOfArticle = total;
      this.totalPages = this.getTotalPages();
    },

    getTotalPages() {
      return Math.ceil(this.totalNoOfArticle / this.perPage);
    },

    changePage(page: number) {
      if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
        this.currentPage = page;
        this.fetchData();
      }
    },

    prevPage() {
      if (this.currentPage! > 1) {
        this.currentPage -= 1;
        this.fetchData();
      }
    },

    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage += 1;
        this.fetchData();
      }
    },

    fetchData() {
      this.callApi();
    },

    getLinkUrl(full_slug: string) {
      const slug = `${appURL}${full_slug?.split("/").slice(1).join("/")}`;

      return slug;
    },

    getDateFormat(date: string) {
      const dateValue = new Date(date);
      return format(dateValue, "dd-MM-yyyy");
    },
  };
}
