import type { AlpineComponent } from "alpinejs";
import {
  fetchPopularProducts,
  parsePLPDataFormat,
  type ProductCardAPIFormat,
} from "~/utils/storyblok/fetchExternalClientAPI";

type config = {
  isPopular: string;
  limit: number;
};

type PopularProducts = AlpineComponent<{
  isPopular: string;
  limit: number;
  isLoading: boolean;
  fetchedProducts: ProductCardAPIFormat[];
  init: () => Promise<void>;
  getBrandSlug: (brandName: string) => string;
}>;

export function popularProducts(config: config) {
  return <PopularProducts>{
    isPopular: config.isPopular ?? 0,
    limit: config.limit ?? 3,
    isLoading: false,
    fetchedProducts: [],
    async init() {
      const isPopularEndpoint = "/catalog-search";
      const params = new URLSearchParams({
        category: "11",
      });

      try {
        this.isLoading = true;
        const fetchedPopularProducts = await fetchPopularProducts(isPopularEndpoint, params);
        const parsedProducts = parsePLPDataFormat(fetchedPopularProducts);
        for (let prod of parsedProducts) {
          this.fetchedProducts.push(prod);
          this.fetchedProducts = this.fetchedProducts.slice(0, this.limit);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
        return;
      } finally {
        this.isLoading = false;
      }
    },
    getBrandSlug(brandName: string) {
      if (brandName === "Poolwerx") {
        return "poolwerx-brand";
      }
      return brandName.toLowerCase().replace(/\s+/g, "-");
    },
  };
}
