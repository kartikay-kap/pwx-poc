import type { Alpine } from "alpinejs";
import { objectToUrlParams } from "~/utils/objects/objectToUrlParams";

type Config = {
  show: boolean;
  name: string;
  cards: any;
  jotFormId?: string;
  addparamsForProduct?: any;
};

export function siteModal(config?: Config, Alpine: Alpine) {
  return {
    show: config?.show || false,
    name: config?.name || "",
    cards: config?.cards || [],
    bodyWrapper: document.querySelector("body") as HTMLElement | null,
    scrollbarWidth: window.innerWidth - document.documentElement.clientWidth,
    jotFormId: config?.jotFormId || "",
    formURL: "https://poolwerx.jotform.com/jsform",
    hasPoolWerxLocation: false,
    loadingJotForm: false,

    poolwerxLocation: {
      id: "",
      name: "",
      address: "",
      serviceType: "",
      phone: "",
      phonelink: "",
    },

    currentProduct: null,
    pageShowEventAdded: false,

    addparamsForProduct: config?.addparamsForProduct || null,

    init() {
      this.getPoolwerxLocation();
    },

    setCurrentProduct(product: any) {
      this.currentProduct = product.detail;
    },

    getBaseModalName(modalName: string): string {
      return modalName.includes("-uid-") ? modalName.split("-uid-")[0] : modalName;
    },

    shouldTriggerDatalayer(modalName: string): boolean {
      const triggerModals = [
        "service-form-modal",
        "request-quote-form-modal",
        "contact-form-modal",
        "contact-modal-form",
        "franchise-enquiry-form-modal",
        "commercial-enquiry-form-modal",
        "franchise-sales-enquiry-form-modal",
        "find-a-poolwerx-modal",
      ];
      return triggerModals.includes(modalName);
    },

    async triggerModalDatalayer(modalName: string) {
      const currentPool = this.$store.currentPool.currentPoolData;

      const eventMap = {
        "service-form-modal": "standard_service_cta",
        "request-quote-form-modal": "request_quote_item",
        "contact-form-modal": "standard_service_cta",
        "contact-modal-form": "standard_service_cta",
        "franchise-enquiry-form-modal": "standard_service_cta",
        "commercial-enquiry-form-modal": "standard_service_cta",
        "franchise-sales-enquiry-form-modal": "standard_service_cta",
        "find-a-poolwerx-modal": "find_local_store_item",
      };

      const eventName = eventMap[modalName];
      if (!eventName) return;

      let items = [];
      if (this.currentProduct) {
        items.push({
          item_name: this.currentProduct?.item_name,
          item_id: this.currentProduct?.item_id,
          price: null,
          item_brand: this.currentProduct?.item_brand,
          item_category: this.currentProduct?.item_category,
          item_category2: null,
          item_category3: null,
          item_rating: null,
          item_review_count: null,
          quantity: 1,
        });
      }

      const datalayerObject = {
        store_id: currentPool?.id || "",
        store_name: currentPool?.name || "",
        franchise_id: currentPool?.id || "",
        franchise_name: currentPool?.name || "",
        ecommerce: { currency: undefined, value: undefined, items: items },
      };

      console.log("Modal CTA Data Layer:", datalayerObject);
      await this.$store.datalayer.datalayerPage(eventName, datalayerObject);
    },

    openModal(value: { detail: any }, link: string) {
      // Handle both old string format and new object format to disable datalayer triggering if needed
      let modalName: string;
      let skipDatalayer = false; // default behavior preserved

      if (typeof value.detail === "object" && value.detail.modalName) {
        modalName = value.detail.modalName;
        skipDatalayer = value.detail.skipDatalayer || false;
      } else {
        // Old format: just 'service-form-modal' as string skipDatalayer stays false (default behavior)
        modalName = value.detail;
      }
      // console.log("🧑‍💻modalName 👉", modalName, "👈 🛑");
      const baseModalName = this.getBaseModalName(modalName);

      if (baseModalName === this.name) {
        this.show = true;
        this.addOverflowOnBody();

        // Trigger datalayer for specific modals - now controlled by the flag
        if (!skipDatalayer && this.shouldTriggerDatalayer(baseModalName)) {
          this.triggerModalDatalayer(baseModalName);
        }

        if (!value && link) {
          window.open(link, "_self");
        }

        if (this.show) {
          this.loadJotForm();
        }
      }

      if (!this.pageShowEventAdded) {
        window.addEventListener("pageshow", (event) => {
          if (event.persisted) {
            this.loadJotForm();
          }
        });
        this.pageShowEventAdded = true;
      }
    },

    closeModal(value: { detail: string }, link: string) {
      this.show = false;
      this.removeOverflowOnBody();

      const baseModalName = value ? this.getBaseModalName(value.detail) : null;

      if ((value && baseModalName === this.name) || !value) {
        const inputElement = document.getElementById("locationInput") as HTMLInputElement;
        if (inputElement) {
          inputElement.value = "";
        }
      }
    },

    addOverflowOnBody() {
      this.bodyWrapper?.classList.add("overflow-hidden");
      this.bodyWrapper?.classList.add("device-overflow");
      document.documentElement.style.paddingRight = `${this.scrollbarWidth}px`;
    },

    removeOverflowOnBody() {
      this.bodyWrapper?.classList.remove("overflow-hidden");
      this.bodyWrapper?.classList.remove("device-overflow");
      document.documentElement.style.paddingRight = `0px`;
    },

    loadJotForm() {
      this.loadingJotForm = true;
      const wrapper = this.$refs.formwrapper;
      if (wrapper && this.jotFormId !== "") {
        wrapper.innerHTML = "";

        let scriptSrc = `${this.formURL}/${this.jotFormId}`;

        if (this.addparamsForProduct !== null) {
          const urlParams = objectToUrlParams(this.addparamsForProduct);
          scriptSrc = `${scriptSrc}?${urlParams}`;
        }

        const scriptTag = document.createElement("script");
        scriptTag.type = "text/javascript";
        scriptTag.src = scriptSrc;
        scriptTag.addEventListener("load", () => {
          setTimeout(() => {
            this.loadingJotForm = false;
          }, 1500);
        });
        wrapper.appendChild(scriptTag);
      } else if (wrapper) {
        wrapper.innerHTML = "Form Not defined";
      }
    },

    getPoolwerxLocation() {
      const currentPool: any = localStorage.getItem("currentPool");
      if (currentPool) {
        const data = JSON.parse(currentPool);
        this.poolwerxLocation.id = data.id;
        this.poolwerxLocation.name = data.name;
        this.poolwerxLocation.address = data.full_address;
        this.poolwerxLocation.serviceType = data.type;
        this.poolwerxLocation.phone = data.phoneNo;
        this.poolwerxLocation.phonelink = `tel:${data.phoneNo}`;
        this.hasPoolWerxLocation = true;
      }
    },
  };
}
