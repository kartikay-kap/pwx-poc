import type { AlpineComponent } from "alpinejs";
import { getMetadata } from "~/utils/getMetadata";
import { getStories } from "~/utils/storyblok/fetchSBStories";
import { fetchSearchData, type SearchData } from "~/utils/storyblok/fetchSearchResults";

type AlpineSearch = AlpineComponent<{
  searchQuery: string;
  focused: boolean;
  results: SearchData[];
  isLoading: boolean;
  bodyWrapper: HTMLElement | null;
  scrollbarWidth: Number;
  searchEndpoint: string;
  performSearch: (inputQuery: string) => Promise<void>;
  openSearch: () => void;
  closeSearch: () => void;
  clearQuery: () => void;
  focusOntheInput: () => void;
  addOverflowOnBody: () => void;
  removeOverflowOnBody: () => void;
  searchedPages: any[];
  redirectToSearchPage: (searchInput: string, queryString?: string) => void;
  fetchCategoriesListFromStoryblok: () => Promise<void>;
  storyblokCategories: { name: string; slug: string; image: string }[];
}>;

export function searchResults(): AlpineSearch {
  return {
    searchQuery: "",
    results: [],
    focused: false,
    isLoading: false,
    bodyWrapper: document.querySelector("body") as HTMLElement | null,
    scrollbarWidth: window.innerWidth - document.documentElement.clientWidth,
    searchedPages: [],
    searchEndpoint: "/catalog-search-suggestions",
    storyblokCategories: [],

    async performSearch(inputQuery: string) {
      try {
        this.searchedPages.splice(0);
        this.isLoading = true;
        const response: any = await fetchSearchData(this.searchEndpoint, inputQuery);
        this.results = response || [];
        if (
          Array.isArray(this.results?.[0]?.externalCmsPageCollection) &&
          this.results?.[0]?.externalCmsPageCollection.length > 0
        ) {
          const storyIds = this.results?.[0]?.externalCmsPageCollection.map((story) => {
            return story.storyId;
          });

          const token = this.tk; // this comes from the main x-data
          const contentRegion = this.contentRegion; // this comes from the main x-data
          const version = this.sbVersion; // this comes from the main x-data

          const storyblokParams = {
            starts_with: contentRegion + "/",
            by_ids: storyIds.toString(),
            version: version,
            per_page: 20,
          };

          const fetchStories = await getStories(token, contentRegion, storyblokParams);

          if (fetchStories && fetchStories?.data && Array.isArray(fetchStories?.data.stories)) {
            for (let story of fetchStories?.data.stories) {
              let metaData = await getMetadata(story);
              this.searchedPages.push({ ...metaData });
            }
          }
        }

        if (Array.isArray(this.results?.[0]?.categoryCollection) && this.results?.[0]?.categoryCollection.length > 0) {
          const res = await this.fetchCategoriesListFromStoryblok();
          const matchedCategories = this.results?.[0]?.categoryCollection.map((category: any) => {
            const categorySlug = category.categoryKey;
            const matchedCategory = res.find((cat: any) => cat.slug === categorySlug);
            if (matchedCategory && matchedCategory?.content?.image?.filename !== "") {
              return {
                name: category?.name,
                slug: category?.categoryKey,
                image: matchedCategory?.content?.image?.filename,
              };
            }
            return {
              name: category.name,
              slug: category.categoryKey,
              image: "",
            };
          });
          this.storyblokCategories = matchedCategories;
        }
        this.isLoading = false;
      } catch (error) {
        console.error("Error fetching suggestions:", error);
        this.isLoading = false;
      }
    },
    init() {},

    closeSearch() {
      this.focused = false;
      this.clearQuery();
      this.removeOverflowOnBody();
    },

    clearQuery() {
      this.searchQuery = "";
      this.results = [];
    },

    async fetchCategoriesListFromStoryblok() {
      try {
        const fetchCategoriesEndpoint = "/api/get-storyblok-category";
        const fetchCategories = await fetch(fetchCategoriesEndpoint);
        if (!fetchCategories.ok) {
          throw new Error(`Failed to fetch categories: ${fetchCategories.status}`);
        }
        const data = await fetchCategories.json();
        return data.stories || [];
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    },

    redirectToSearchPage(searchInput: string, queryString?: string) {
      this.searchQuery = searchInput || this.searchQuery;
      if (this.searchQuery.length < 3) {
        this.results = [];
        return;
      }
      if (queryString === undefined) {
        window.location.href = `/search/?q=${encodeURIComponent(this.searchQuery)}`;
      }

      if (queryString === "Product") {
        window.location.href = `/search/?q=${encodeURIComponent(this.searchQuery)}&tab=${queryString}`;
      }
    },

    openSearch() {
      this.focused = true;
      this.focusOntheInput();
      this.addOverflowOnBody();
    },

    focusOntheInput() {
      const input = this.$refs.searchInput;
      if (input) {
        input.focus();
      }
    },

    addOverflowOnBody() {
      this.bodyWrapper?.classList.add("overflow-hidden");
      // this.bodyWrapper?.classList.add("device-overflow");
      document.documentElement.style.paddingRight = `${this.scrollbarWidth}px`;
    },

    removeOverflowOnBody() {
      this.bodyWrapper?.classList.remove("overflow-hidden");
      // this.bodyWrapper?.classList.remove("device-overflow");
      document.documentElement.style.paddingRight = `0px`;
    },
  };
}
