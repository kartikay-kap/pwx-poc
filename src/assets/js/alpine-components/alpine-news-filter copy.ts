import { getStories } from "~/utils/storyblok/fetchSBStories";

export function NewsFilter(config: any) {
  return {
    isDataFiltered: false,
    openFilterModal: false,
    page: config?.page || 1,
    isLastpage: false,
    isLoading: false,
    filteredStories: [],
    formData: {
      categories: [],
    },

    init() {
      console.log("News Filter Init");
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
      this.callApi(this.formData.categories);
    },

    clearAllCategories() {
      this.formData.categories = [];
      this.stories = [];
      this.isDataFiltered = false;
    },

    clearSelectedFilter(cat: string) {
      this.formData.categories = this.formData.categories.filter((item) => item !== cat);
      this.callApi(this.formData.categories);
    },

    clearFilters() {
      this.clearAllCategories();
    },

    async callApi(cat: any = []) {
      const categoriesSelected = cat;

      const token = this.tk; // this comes from the main x-data
      const contentRegion = this.contentRegion; // this comes from the main x-data
      const version = this.sbVersion; // this comes from the main x-data

      this.isLoading = true;
      this.isDataFiltered = true;

      const parameters = {
        by_slugs: config?.bySlugs || "",
        version: version,
        page: this.page?.toString(),
        per_page: config?.perPage?.toString() || "",
        filter_query: {},
      };

      if (Array.isArray(this.formData.categories) && this.formData.categories.length > 0) {
        parameters.filter_query.category = {
          in: this?.formData?.categories.toString() || "",
        };
      }

      try {
        const fetchStories = await getStories(token, contentRegion, parameters);
        const { data } = fetchStories;

        if (data.stories && data.stories?.length > 0) {
          this.filteredStories = [...this.filteredStories, ...data.stories];
        } else if (data.stories && data.stories?.length === 0) {
          this.isLastpage = true;
        }
      } catch (error) {
        console.error("Error fetching more stories:", error);
      } finally {
        this.isLoading = false; // Reset isLoading state
      }
    },
  };
}
