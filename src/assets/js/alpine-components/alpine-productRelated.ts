import type { AlpineComponent } from "alpinejs";
import { getRequiredURI } from "~/utils/getRequiredURI";
import {
  extractPDPUrl,
  fetchProductRelated,
  type ProductCardAPIFormat,
} from "~/utils/storyblok/fetchExternalClientAPI";
import { getRandomItems } from "../utils/functions/getRandomItems";

type config = { open: boolean };

type ProductRelated = AlpineComponent<{
  fetchedRelatedProducts: ProductCardAPIFormat[];
  current_product: string;
  is_loading: boolean;
  init: () => Promise<void>;
  getBrandSlug: (brandName: string) => string;
}>;

export function productRelated(config: config) {
  return <ProductRelated>{
    current_product: "",
    fetchedRelatedProducts: [],
    is_loading: false,
    async init() {
      this.current_product = getRequiredURI(5);

      const productRealtedEndpoint = `/abstract-products/${this.current_product}/related-products`;

      const params = new URLSearchParams({
        include: "abstract-product-image-sets",
      });

      try {
        this.is_loading = true;
        const fetchData = await fetchProductRelated(productRealtedEndpoint, params);
        if (fetchData && !fetchData.error) {
          const relatedProductCardData = fetchData.data.map((product: any) => {
            const productImage = fetchData.included.find((image: any) => image.id === product.id);
            return {
              id: product.id,
              url: extractPDPUrl(
                product?.attributes?.name,
                product?.attributes?.sku,
                product?.attributes?.defaultConcreteSku,
                product?.attributes?.mainCategoryKey,
              ),
              image: productImage?.attributes?.imageSets?.[0]?.images?.[0] || {
                externalUrlLarge: "/assets/images/loadingImage.png",
                externalUrlSmall: "/assets/images/loadingImage.png",
              },
              brandName: product.attributes.brandName,
              abstractName: product.attributes.name,
            };
          });

          if (relatedProductCardData.length > 0) {
            this.fetchedRelatedProducts = getRandomItems(relatedProductCardData, 4);
          }
        } else {
          console.error("Failed to fetch popular products:", fetchData.message);
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
        return;
      } finally {
        this.is_loading = false;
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
