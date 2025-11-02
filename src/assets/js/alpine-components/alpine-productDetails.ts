import type { AlpineComponent } from "alpinejs";
import { fetchConcreteProductDetails } from "~/utils/storyblok/fetchExternalClientAPI";
import formatProductDetails from "../utils/functions/formatProductDetails";
import { getRequiredURI } from "~/utils/getRequiredURI";
import { type SortOption } from "../utils/functions/formatOptions";
import updateLastPathSegment from "../utils/functions/updateLastPathSegment";
import { checkIfEmpty } from "../utils/functions/checkIfEmpty";

type Config = {
  recentlyViewedProduct: {
    id: string;
    image: {
      externalUrlLarge: string;
      externalUrlSmall: string;
    };
    brandName: string;
    abstractName: string;
  };
};

type ProductDetailsAPIFormat = {
  data: {};
};

// type AbstractProductDetailsAPIFormat = {
//   data: {};
//   included: [];
// };

type ProductDetails = AlpineComponent<{
  recentlyViewedProduct: {
    id: string;
    image: {
      externalUrlLarge: string;
      externalUrlSmall: string;
    };
    brandName: string;
    abstractName: string;
  };
  current_product: string;
  // abstract_product_details: AbstractProductDetailsAPIFormat[];
  product_details: ProductDetailsAPIFormat[];
  // product_details_included: [];
  product_specifications: {};
  // product_warranty: {};
  // product_guides_and_downloads: {};
  product_overview: {};
  product_description: "";
  is_loading: boolean;
  current_product_concrete_sku_value: string;
  current_product_concrete_sku_label: string;
  showProductConcreteIds: boolean;
  concreteIdsOptions: SortOption[];
  init: () => Promise<void>;
  concreteProductDetails: (concreteProductSku: string) => Promise<void>;
  // abstractProductDetails: () => Promise<void>;
  toogleProductConcreteIdsDropdown: () => void;
  selectProductConcreteIdsOption: (value: string, label: string) => void;
  closeProductConcreteIdsDropdown: () => void;
  // supperAttributes: {};
  showUpdatedValue: boolean;
}>;

export function productDetails(config: Config) {
  return <ProductDetails>{
    recentlyViewedProduct: config.recentlyViewedProduct ?? {},
    current_product: "",
    current_catgeory: "",
    // abstract_product_details: [],
    product_details: [],
    // product_details_included: [],
    product_specifications: {},
    // product_warranty: {},
    // product_guides_and_downloads: {},
    product_overview: {},
    is_loading: false,
    showProductConcreteIds: false,
    concreteIdsOptions: [],
    current_product_concrete_sku_value: "",
    current_product_concrete_sku_label: "",
    absProduct: [],
    // supperAttributes: {},
    showUpdatedValue: false,
    product_description: "",

    async init() {
      this.current_product = getRequiredURI(5);
      const currentCategory = getRequiredURI(4);
      if (currentCategory) {
        this.current_catgeory = currentCategory.replace(/-/g, " ");
      }
      // console.log(getRequiredURI(4), "current_product");

      if (this.recentlyViewedProduct.brandName !== "" && this.recentlyViewedProduct.abstractName !== "") {
        const currentProductData = {
          url: window.location.pathname,
          image:
            this.recentlyViewedProduct?.image?.externalUrlLarge && this.recentlyViewedProduct?.image?.externalUrlSmall
              ? this.recentlyViewedProduct?.image
              : {
                  externalUrlLarge: "/assets/images/loadingImage.png",
                  externalUrlSmall: "/assets/images/loadingImage.png",
                },
          brandName: this.recentlyViewedProduct?.brandName,
          abstractName: this.recentlyViewedProduct?.abstractName,
          id: this.recentlyViewedProduct?.id,
        };
        if (currentProductData) {
          window.Alpine.store("recentlyViewedProducts").setCurrentProduct(currentProductData);
        }
        this.triggerViewItemDataLayer("view_item");
      }

      const hasproductSku = !!(this.current_product && this.current_product !== "");

      // await this.abstractProductDetails();

      // Todo Data layer
      // const items = {
      //   item_name: this.current_product?.current_product,
      //   item_id: this.product_details?.id,
      //   price: "",
      //   item_brand: this.product_specifications?.Brand,
      //   item_category: this.product_details?.categories,
      //   item_category2: this.product_details?.categories,
      //   item_category3: this.product_details?.categories,
      //   item_rating: this.product_details?.rating,
      //   item_review_count: this.product_details?.review_count,
      //   quantity: 1,
      // };
      // this.$store?.datalayer.datalayerPage("view_item", {
      //   store_id: "98765",
      //   store_name: "Poolwerx Newstead",
      //   franchise_id: "1",
      //   ecommerce: {
      //     currency: "AUD", // Example: AUD
      //     value: "",
      //     items: items,
      //   },
      // });

      // const defaultImage = import.meta.env.PUBLIC_DEFAULT_IMAGE;
      // const currentProductData = {
      //   //image is shown from abstract product details
      //   image: this.abstract_product_details?.included[0]?.attributes?.imageSets[0]?.images[0] || {
      //     externalUrlLarge: defaultImage,
      //     externalUrlSmall: defaultImage,
      //   },
      //   //these two data are from concrete detals
      //   brandName: this.concrete_product_details?.data.attributes.sku || "",
      //   abstractName: this.abstract_product_details?.data?.attributes.name || "",
      // };

      //   if (currentProductData) {
      //     window.Alpine.store("recentlyViewedProducts").setCurrentProduct(currentProductData);
      //   }
    },

    async triggerViewItemDataLayer(event: string) {
      const currentPool = this.$store.currentPool.currentPoolData;

      const currentItem = {
        item_name: this.recentlyViewedProduct?.abstractName || "",
        item_id: this.recentlyViewedProduct?.id || "",
        price: undefined,
        item_brand: this.recentlyViewedProduct?.brandName || "",
        item_category: this.current_catgeory || "",
        item_category2: undefined,
        item_category3: undefined,
        item_rating: undefined,
        item_review_count: undefined,
        quantity: 1,
      };

      const datalayerObject = {
        store_id: currentPool?.id || "",
        store_name: currentPool?.name || "",
        franchise_id: currentPool?.id || "",
        franchise_name: currentPool?.name || "",
        ecommerce: { currency: undefined, value: undefined, items: [{ ...currentItem }] },
      };
      await this.$store.datalayer.datalayerPage(event, datalayerObject);
    },

    getBrandSlug(brandName: string) {
      if (brandName === "Poolwerx") {
        return "poolwerx-brand";
      }
      return brandName.toLowerCase().replace(/\s+/g, "-");
    },

    async concreteProductDetails(concreteProductSku: string) {
      try {
        this.is_loading = true;
        this.showUpdatedValue = true;
        const concreteProductParams = new URLSearchParams({
          include: "abstract-product-image-sets",
        });

        const concreteProductDetailsEndpoint = `/concrete-products/${concreteProductSku}`;

        const concreteDetails: any = await fetchConcreteProductDetails(
          concreteProductDetailsEndpoint,
          concreteProductParams,
        );

        if ("data" in concreteDetails) {
          this.product_details = concreteDetails.data;

          // Get feature benefit for product overview section
          this.product_description = concreteDetails?.data?.attributes?.description;
          const featureBenefit = concreteDetails?.data?.attributes?.featureBenefit;

          //here specific product details is formatted using format product details functions
          const { productSpecifications } = formatProductDetails(
            concreteDetails.data.attributes.attributes,
            concreteDetails.data.attributes.attributeNames,
          );

          // const { productWarranty, productGuidesAndDownloads } = formatProductDetails(
          //   this.abstract_product_details?.data?.attributes.attributes,
          //   this.abstract_product_details?.data.attributes.attributeNames,
          // );

          this.product_specifications =
            checkIfEmpty(productSpecifications) &&
            Object.fromEntries(Object.entries(productSpecifications).filter(([_, value]) => value !== ""));

          // Get supper attributes for PDP
          // this.supperAttributes = getSupperAttributes(this.abstract_product_details?.data?.attributes?.attributeNames, this.abstract_product_details?.data?.attributes?.attributeMap?.attribute_variant_map);

          // this.product_overview = checkIfEmpty(productOverview);
          this.product_overview = featureBenefit;
          // this.product_warranty = checkIfEmpty(productWarranty);
          // this.product_guides_and_downloads = checkIfEmpty(productGuidesAndDownloads);
        } else {
          console.error("Failed to fetch concrete product details:", concreteDetails.message);
          // Redirect to a 404 page
          // window.location.href = '/404-product'; // Replace with your 404 page path
        }
      } catch (error) {
        console.error("Failed to fetch concrete product details:", error);
        // Redirect to a 404 page
        // window.location.href = '/404-product'; // Replace with your 404 page path
      } finally {
        this.is_loading = false;
      }
    },

    toogleProductConcreteIdsDropdown() {
      this.showProductConcreteIds = !this.showProductConcreteIds;
    },
    closeProductConcreteIdsDropdown() {
      this.showProductConcreteIds = false;
    },
    selectProductConcreteIdsOption(value, label) {
      // console.log(value, label);
      this.current_product_concrete_sku_label = label;
      this.current_product_concrete_sku_value = value;
      this.concreteProductDetails(this.current_product_concrete_sku_value);
      updateLastPathSegment(this.current_product_concrete_sku_value);
      this.closeProductConcreteIdsDropdown();
      this.showProductConcreteIds = false;
    },
  };
}
