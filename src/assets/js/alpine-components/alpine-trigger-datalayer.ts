import type { Alpine } from "alpinejs";

type Config = { formData: any };

export function triggerDatalayer(config: Config, Alpine: Alpine) {
  return {
    formData: config?.formData || null,
    async init() {
      if (!this.formData && !this.formData.event) return;
      const currentPool = this.$store.currentPool.currentPoolData;
      if (this.formData.event === "request_quote_item_form_submit") {
        const datalayerObject = {
          store_id: currentPool?.id || "",
          store_name: currentPool?.name || "",
          franchise_id: currentPool?.id || "",
          franchise_name: currentPool?.name || "",
          form_id: this.formData?.formID || "",
          ecommerce: {
            currency: "",
            value: "",
            items: [
              {
                item_name: this.formData?.item_name || "",
                item_id: this.formData?.item_id || "",
                price: undefined,
                item_brand: this.formData?.item_brand || "",
                item_category: this.formData?.item_category || "",
                item_category2: undefined,
                item_category3: undefined,
                item_rating: undefined,
                item_review_count: undefined,
                quantity: 1,
              },
            ],
          },
        };

        await this.$store.datalayer.datalayerPage("request_quote_item_form_submit", datalayerObject);
      } else if (this.formData.event === "standard_service_enquiry") {
        const datalayerObject = {
          form_type: "standard_service_enquiry",
          store_id: currentPool?.id || "",
          store_name: currentPool?.name || "",
          franchise_id: currentPool?.id || "",
          franchise_name: currentPool?.name || "",
          form_id: this.formData?.formID || "",
          marketing_consent: this.formData?.["termsandconditions[0]"] || "",
          form_data: {
            enquiry_type: this.formData?.requirement || "",
            pool_or_spa: this.formData?.pooltype || "",
            requested_service: this.formData?.serviceafter || "",
            emergency: this.formData?.emergencymessage || "",
            above_or_inground: this.formData?.poolelevation || "",
            existing_customer: this.formData?.existingcustomer || "",
          },
        };
        await this.$store.datalayer.datalayerPage("form_submission", datalayerObject);
      } else if (this.formData.event === "commercial_enquiry") {
        const datalayerObject = {
          form_type: "commercial_enquiry",
          store_id: currentPool?.id || "",
          store_name: currentPool?.name || "",
          franchise_id: currentPool?.id || "",
          franchise_name: currentPool?.name || "",
          form_id: this.formData?.formID || "",
          form_data: {
            commercial_sector: this.formData?.commercialsector || "",
            commercial_service: this.formData?.commercialservicetype || "",
          },
        };
        await this.$store.datalayer.datalayerPage("form_submission", datalayerObject);
      } else if (this.formData.event === "franchise_enquiry") {
        const datalayerObject = {
          form_type: "franchise_enquiry",
          form_id: this.formData?.formID || "",
          form_data: {
            desired_franchise_type: this.formData?.desiredfranchise || "",
            ideal_timeframe: this.formData?.idealtimeframe || "",
            investment: this.formData?.investment || "",
          },
        };
        await this.$store.datalayer.datalayerPage("form_submission", datalayerObject);
      } else if (this.formData.event === "apply_for_role" || this.formData.event === "expression_of_interest") {
        const datalayerObject = {
          form_type: this.formData.event,
          form_id: this.formData?.formID || "",
          form_data: {
            role_type: this.formData?.roletype || "",
            employment_type: this.extractAndConcat("employmenttype", this.formData),
            location_preference: this.formData?.locationpreference || "",
          },
        };
        await this.$store.datalayer.datalayerPage("form_submission", datalayerObject);
      } else if (this.formData.event === "campaign_form") {
        const ignoreFields = [
          "fullname",
          "firstname",
          "lastname",
          "email",
          "phonenumber",
          "hiddenformname",
          "gmapsaddress",
          "event",
          "name",
          "name[first]",
          "name[last]",
          "phonenumber[full]",
          "ip",
          "addressline1",
          "addressline2",
          "suburb",
          "postcode",
          "state",
          "submission_id",
          "formID",
          "country",
        ];
        let formSelections = "";
        for (let formItem in this.formData) {
          if (!ignoreFields.includes(formItem)) {
            formSelections += formItem + ": " + this.formData[formItem] + "; ";
          }
        }

        // add for campaign form
        const datalayerObject = {
          form_type: "campaign_form",
          store_id: currentPool?.id || "",
          store_name: currentPool?.name || "",
          franchise_id: currentPool?.id || "",
          franchise_name: currentPool?.name || "",
          form_id: this.formData?.formID || "",
          campaign_name: this.formData?.campaignname || this.formData?.campaign_form || "",
          form_data: {
            enquiry_type: this.formData?.requirement || this.formData?.enquirytype || "",
            form_selections: formSelections,
          },
        };
        await this.$store.datalayer.datalayerPage("form_submission", datalayerObject);
      } else if (this.formData.event === "pdf_download") {
        const datalayerObject = {
          store_id: currentPool?.id || "",
          form_id: this.formData?.formID || "",
          store_name: currentPool?.name || "",
          franchise_id: currentPool?.id || "",
          franchise_name: currentPool?.name || "",
          pdf_name: this.formData?.pdf_name || "",
          pdf_url: this.formData?.pdf_url || "",
        };
        await this.$store.datalayer.datalayerPage("pdf_download", datalayerObject);
      }
    },

    // extracts employmenttype[0] employmenttype[1] values to comma seperated
    extractAndConcat(baseKey: string, obj: any) {
      return Object.keys(obj)
        .filter((key) => key.startsWith(`${baseKey}[`))
        .sort((a: any, b: any) => {
          const indexA = parseInt(a.match(/\[(\d+)\]/)[1], 10);
          const indexB = parseInt(b.match(/\[(\d+)\]/)[1], 10);
          return indexA - indexB;
        })
        .map((key) => obj[key])
        .join(", ");
    },
  };
}
