import type { AlpineComponent } from "alpinejs";
import { getMetadata } from "~/utils/getMetadata";
import { getStories } from "~/utils/storyblok/fetchSBStories";
import { featchStoryblokSearchPageId, fetchSearchData, type SearchData } from "~/utils/storyblok/fetchSearchResults";

type AlpineSearchPage = AlpineComponent<{
  query: string;
  results: SearchData[];
  pageResults: any[];
  activeTab: string;
  count: number;
  searchEndpoint: string;
  loadingState: boolean;
  loadingPages: boolean;
  datalayerAdded: boolean;
  searchedPages: any[];
  totalProducts: number;
  changeTab: (tab: string) => void;
  updateTotalProducts: (number: number) => void;
  performSearch: (inputQuery: string) => Promise<void>;
  searchDatalayer: () => void;
}>;

export function searchPageResults(): AlpineSearchPage {
  return {
    query: "",
    results: [],
    pageResults: [],
    activeTab: "Pages",
    loadingState: true,
    loadingPages: false,
    searchedPages: [],
    totalProducts: 0,
    searchEndpoint: "/cms-pages",
    count: 1,
    datalayerAdded: false,

    async init() {
      const urlParams = new URLSearchParams(window.location.search);
      this.query = urlParams.get("q") || "";

      const tab = urlParams.get("tab") || "";

      if (tab === "Product") {
        this.activeTab = "Product";
      }
      try {
        if (this.query.length < 3) {
          this.results = [];
          this.loadingState = false;
          return;
        }
        await this.performSearch(this.query);
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        this.loadingState = false;
      }
    },

    updateTotalProducts(number) {
      if (number) {
        this.totalProducts = number;
      } else {
        this.totalProducts = 0;
      }
    },

    async searchDatalayer() {
      const currentPool = this.$store.currentPool.currentPoolData;

      const dataLayerObject = {
        search_term: this.query,
        search_result_page_count: this.searchedPages.length,
        search_result_product_count: this.totalProducts,
        store_id: currentPool?.id || "",
        store_name: currentPool?.name || "",
        franchise_id: currentPool?.id || "",
        franchise_name: currentPool?.name || "",
      };

      await this.$store.datalayer.datalayerPage("internal_search", dataLayerObject);
      this.datalayerAdded = true;
    },
    async performSearch(inputQuery: string) {
      try {
        this.searchedPages.splice(0);
        const response: any = await featchStoryblokSearchPageId(this.searchEndpoint, inputQuery);

        this.pageResults = response || [];

        const contentRegion = this.contentRegion; // this comes from the main x-data

        if (this.pageResults && this.pageResults.length === 0 && contentRegion !== "us") {
          this.activeTab = "Product";
        }

        if (this.pageResults && this.pageResults.length > 0) {
          const storyIds = this.pageResults.toString();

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
        this.loadingPages = false;
        if (this.query && !this.datalayerAdded) {
          this.searchDatalayer();
        }
      } catch (error) {
        console.error("Error fetching suggestions:", error);
      }
    },

    changeTab(tab: string) {
      this.activeTab = tab;
    },
  };
}
