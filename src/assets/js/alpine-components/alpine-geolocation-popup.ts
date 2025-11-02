import Alpine from "alpinejs";

type GeolocationPopupProps = {
  showGeoLocationPopup: boolean;
  init: () => void;
  closeModal: () => void;
  setModalOptionSelected: (value: boolean) => void;
  getObjectByCountryCode: (code: string) => any;
  checkModalOptionSelected: () => boolean;
  detectUserLocation: () => Promise<string | null>;
  addContinueBrowsingListener: () => void;
  contentRegion?: string;
  detectedCountry?: string | null;
  $el?: HTMLElement;
  countryChecks: Array<{
    code: string;
    country: string;
    countryText: string;
    url: string;
    domain: string;
  }>;
};

Alpine.data(
  "geoModal",
  (): GeolocationPopupProps => ({
    showGeoLocationPopup: false,
    detectedCountry: null,
    addContinueBrowsingListener() {
      const continueLink = this.$el?.querySelector('a[href="#continue-browsing"]');
      if (continueLink) {
        continueLink.addEventListener("click", (e) => {
          e.preventDefault();
          this.closeModal();
        });
        continueLink.style.color = "#00a3bb";
        continueLink.style.textDecoration = "underline";
        continueLink.style.fontFamily = "Montserrat";
        continueLink.style.fontSize = "16px";
        continueLink.style.fontStyle = "normal";
        continueLink.style.fontWeight = "600";
      }
    },

    async init() {
      const currentSiteCountry = this.contentRegion?.toUpperCase();
      const detectedCountry = await this.detectUserLocation();
      this.detectedCountry = detectedCountry;

      if (!detectedCountry || !currentSiteCountry) return;
      if (detectedCountry === currentSiteCountry) return;

      // console.log("🧑‍💻 Currently Viewing 👉", currentSiteCountry, "👈 Site. 🛑");
      // console.log("🧑‍💻 User is from ==>", detectedCountry, " Viewing ==> ", currentSiteCountry, "👈 🛑");

      const supportedCountries = this.countryChecks.map((country) => country.code);
      const shouldShowPopup =
        supportedCountries.includes(detectedCountry) &&
        supportedCountries.includes(currentSiteCountry) &&
        detectedCountry !== currentSiteCountry;

      if (!shouldShowPopup) return;

      const userRegionalSite = this.getObjectByCountryCode(detectedCountry);
      if (!userRegionalSite) {
        return;
      }

      const hasUserAlreadyChosen = this.checkModalOptionSelected();
      if (hasUserAlreadyChosen) return;

      // console.log("🧑‍💻 Modal will redirect to ==>👉", detectedCountry, "👈 🛑");
      // console.log(
      //   "this.getObjectByCountryCode(detectedCountry)?.url",
      //   this.getObjectByCountryCode(detectedCountry)?.url,
      // );
      this.showGeoLocationPopup = true;
    },

    closeModal() {
      this.showGeoLocationPopup = false;
      this.setModalOptionSelected(true);
    },

    setModalOptionSelected(value: boolean) {
      localStorage.setItem("country-selected", value.toString());
    },

    countryChecks: [
      {
        code: "AU",
        country: "Australia",
        countryText: "Australian",
        url: "https://www.poolwerx.com.au",
        domain: "www.poolwerx.com.au",
      },
      {
        code: "US",
        country: "United States",
        countryText: "US",
        url: "https://www.poolwerx.com",
        domain: "www.poolwerx.com",
      },
      {
        code: "NZ",
        country: "New Zealand",
        countryText: "New Zealand",
        url: "https://www.poolwerx.co.nz",
        domain: "www.poolwerx.co.nz",
      },
    ],

    getObjectByCountryCode(code: string) {
      // @ts-ignore
      return this.countryChecks.find((obj: any) => obj.code === code) || null;
    },

    checkModalOptionSelected() {
      const selected = localStorage.getItem("country-selected");
      return selected === "true";
    },

    async detectUserLocation() {
      try {
        const response = await fetch("https://free.freeipapi.com/api/json", {
          method: "GET",
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        const detectedCountryCode = data.countryCode;
        return detectedCountryCode;
      } catch (error) {
        console.error("Error fetching location:", error);
        return null;
      }
    },
  }),
);
