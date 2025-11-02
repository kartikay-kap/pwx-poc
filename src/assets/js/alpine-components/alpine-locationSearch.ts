import initmap from "~/utils/map";

export function searchLocation(config: any) {
  return {
    isLoading: false,
    isMapLoaded: false,
    googleAutocompleteOptions: config?.mapConfig?.googleAutocompleteOptions || {
      types: ["(regions)"],
      componentRestrictions: { country: "au" },
    },
    init() {},

    initAutocomplete() {
      const autocomplete = new google.maps.places.Autocomplete(
        this.$refs.addressAutocomplete as HTMLInputElement,
        this.googleAutocompleteOptions,
      );

      autocomplete.addListener("place_changed", () => {
        const place = autocomplete.getPlace();
        this.setLocation(place);
      });
    },
    setLocation(place: any) {
      const name = place.formatted_address;
      if (name) {
        const lat = place.geometry.location.lat();
        const lng = place.geometry.location.lng();
        this.redirectToLocation(lat, lng, name);
      }
    },
    locationSelected() {},
    redirectToLocation(lat: number, lng: number, name: string) {
      const url = `/locations?address=${name}&lat=${lat}&lng=${lng}`;
      // console.log(url, "url");
      window.location.href = url;
    },
  };
}
