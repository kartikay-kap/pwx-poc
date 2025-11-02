import type { AlpineComponent } from "alpinejs";
import {
  fetchPopularProducts,
  fetchPromotionProducts,
  parsePLPDataFormat,
  type ProductCardAPIFormat,
} from "~/utils/storyblok/fetchExternalClientAPI";

type config = {
  popularProducts: string;
  limit: number;
};

type PromotionProducts = AlpineComponent<{
  popularProducts: string;

  isLoading: boolean;
  fetchedProducts: ProductCardAPIFormat[];
  init: () => Promise<void>;
  getBrandSlug: (brandName: string) => string;
}>;

export function promotionProducts(config: config) {
  return <PromotionProducts>{
    popularProducts: config.popularProducts ?? "",
    isLoading: false,
    fetchedProducts: [],
    async init() {
      const isPromotionEndpoint = `/catalog-search?${this.popularProducts}`;
      const params = new URLSearchParams({
        test: "9",
      });

      try {
        this.isLoading = true;

        let fetchedPopularProducts = await fetchPromotionProducts(isPromotionEndpoint, params);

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
