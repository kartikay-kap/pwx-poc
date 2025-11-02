import { getStories } from "~/utils/storyblok/fetchSBStories";
import { parseURL } from "~/utils/storyblok/getLinkUrl";

export function LoadMoreFilter(config: any) {
  return {
    isDataFiltered: false,
    openFilterModal: false,
    currentPage: config?.page || 1,
    startingPerPage: config?.startingPerPage || config?.perPage,
    perPage: config?.perPage || 6,
    totalPages: Math.ceil(config?.totalNoOfArticle / config?.perPage),
    totalNoOfArticle: config?.totalNoOfArticle || 0,
    featuredArticleLength: config?.featuredArticleLength || 0,
    isLoading: false,
    filteredStories: [],
    tagLink: config.tagLink || "blog/news",
    baseURL: import.meta.env.PUBLIC_APP_URL,
    excludingIDs: config.excluding_ids || 0,

    formData: {
      categories: <any>[],
    },

    filterCategories: config?.filterCategories || "",
    categoriesData: config?.categoriesData || [],
    allSelectedCategories: config?.allSelectedCategories || "",

    selectCategoryFromUrl() {
      const arrayOfFilterCategories = this.filterCategories.split(",");

      arrayOfFilterCategories.map((item: string) => {
        const itemName = item.replace("/", "");
        return this.categoriesData.filter((category: any) => {
          if (category.value === itemName) {
            this.formData.categories.push(`${category.value}`);
            return category.value;
          }
        });
      });

      if (this.filterCategories !== "" && arrayOfFilterCategories.length > 0) {
        const event = this.$refs.filter;
        if (event !== null) {
          const section = event.closest("section");
          section.scrollIntoView({ behavior: "smooth" });
          let offsetHeight = section.offsetTop;
          const headerHeight = document.querySelector("header")?.offsetHeight;
          if (headerHeight) {
            offsetHeight = offsetHeight - headerHeight;
          }
          window.scrollTo({
            top: offsetHeight - 100,
          });
        }
      }
    },

    updateURlOnCategoryChanges() {
      let getFilterParams = "";

      if (this.formData.categories.length > 0) {
        this.formData.categories.map((item: any, index: number) => {
          getFilterParams += item;
          if (this.formData.categories.length - 1 !== index) {
            getFilterParams += ",";
          }
        });
      }

      const url = new URL(window.location.href);
      const params = new URLSearchParams(url.search);

      if (this.formData.categories.length > 0) {
        url.searchParams.set("categories", getFilterParams);
        history.pushState(null, "", decodeURIComponent(url.toString()));
      } else {
        url.searchParams.delete("categories");
        history.pushState(null, "", url);
      }
    },

    init() {
      this.selectCategoryFromUrl();
      this.callApi();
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

    openFilter() {
      this.openFilterModal = true;
    },

    closeFilter() {
      this.openFilterModal = false;
    },

    toggleFilter() {
      this.openFilterModal = !this.openFilterModal;
    },

    applyFilter() {
      this.closeFilter();
      this.currentPage = 1;
      this.isDataFiltered = this.getDataFiltered();
      this.updateURlOnCategoryChanges();
      this.fetchData();
    },

    clearAllCategories() {
      this.formData.categories = [];
      this.currentPage = 1;
      this.isDataFiltered = this.getDataFiltered();
      this.updateURlOnCategoryChanges();
      this.fetchData();
    },

    clearSelectedFilter(cat: string) {
      this.formData.categories = this.formData.categories.filter((item: any) => item !== cat);
      this.currentPage = 1;
      this.updateURlOnCategoryChanges();
      this.fetchData();
    },

    clearFilters() {
      this.clearAllCategories();
    },

    async fetchData() {
      this.isDataFiltered = this.getDataFiltered();
      await this.callApi();
    },

    getDataFiltered() {
      return !(this.formData.categories.length < 1 && this.currentPage === 1);
    },

    getTotalPages() {
      return Math.ceil(this.totalNoOfArticle / this.perPage);
    },

    async callApi() {
      this.isLoading = true;

      const token = this.tk; // this comes from the main x-data
      const contentRegion = this.contentRegion; // this comes from the main x-data
      const version = this.sbVersion; // this comes from the main x-data

      const parameters: any = {
        starts_with: config?.startsWith || "",
        version: version,
        per_page: config?.perPage?.toString(),
        page: this.currentPage?.toString(),
        sort_by: config?.sort_by || "first_published_at:desc",
        excluding_ids: this.excludingIDs.toString() || "",
        filter_query: {},
      };

      if (Array.isArray(this.formData.categories) && this.formData.categories.length > 0) {
        parameters.filter_query.category = {
          in: this?.formData?.categories.toString() || "",
        };
      } else {
        parameters.filter_query.category = {
          in: this.allSelectedCategories,
        };
      }

      try {
        const fetchStories = await getStories(token, contentRegion, parameters);
        const fullResponse = fetchStories;
        const { data } = fullResponse;

        if (data.stories) {
          this.filteredStories = data.stories;
        }

        this.isDataFiltered = this.getDataFiltered();
        this.changePagination(fullResponse.total);
      } catch (error) {
        console.error("Error fetching more stories:", error);
      } finally {
        this.isLoading = false; // Reset isLoading state
      }
    },

    changePagination(total: number) {
      this.totalNoOfArticle = total;
      this.totalPages = this.getTotalPages();
    },

    async changePage(page: number) {
      if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
        this.currentPage = page;
        await this.fetchData();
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
    getTag(input: string) {
      return input.replaceAll("-", " ");
    },
    getTagLink(input: string) {
      return `${this.baseURL}${this.tagLink}?categories=${input}`;
    },

    getLinkURL(url: string) {
      return parseURL(url);
    },
  };
}
