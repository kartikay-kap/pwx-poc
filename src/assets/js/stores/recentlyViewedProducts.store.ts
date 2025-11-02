import type { Alpine, AlpineComponent } from "alpinejs";

type FMVStore = AlpineComponent<{
  recentlyViewedProductData: any;
  lastViewedProduct: any;
  resetRecentlyViewed: () => void;
}>;

export const recentlyViewedProducts = () => {
  window.Alpine.store("recentlyViewedProducts", {
    recentlyViewedProductData: null,
    lastViewedProduct: null,
    init() {
      try {
        const currentProduct = localStorage.getItem("recentlyViewedProducts");
        if (currentProduct) {
          this.recentlyViewedProductData = JSON.parse(currentProduct);
        }
      } catch (e) {
        this.resetRecentlyViewed();
      }
    },
    resetRecentlyViewed() {
      this.recentlyViewedProductData = null;
      localStorage.removeItem("recentlyViewedProducts");
    },
    setCurrentProduct(this: FMVStore, data: any) {
      this.lastViewedProduct = data;
      if (!this.recentlyViewedProductData) {
        this.recentlyViewedProductData = [];
      }

      const index = this.recentlyViewedProductData.findIndex((p: any) => p.id === data.id);
      if (index !== -1) {
        this.recentlyViewedProductData.splice(index, 1);
      }

      this.recentlyViewedProductData.unshift(data);

      if (this.recentlyViewedProductData.length > 5) {
        this.recentlyViewedProductData.pop();
      }

      localStorage.setItem("recentlyViewedProducts", JSON.stringify(this.recentlyViewedProductData));
    },
  } as FMVStore);
};
