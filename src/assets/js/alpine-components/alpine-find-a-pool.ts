import initmap from "~/utils/map";
import { formatResult } from "~/utils/locations";
import { MarkerClusterer } from "@googlemaps/markerclusterer";
import { getStateShortForm } from "~/utils/getStateShortForm";
import { checkDiacriticsMatch } from "~/utils/string/checkDiacriticsMatch";
type Config = {
  locationData: never[];
  initialMapLatitude: number;
  googleAutocompleteOptions: object;
  showParticularPoolMarker: (pool: Pool) => void;
  radius: number;
  initialZoom?: number;
  type: string;

  mapConfig?: {
    googleAutocompleteOptions?: object;
    mapId: string;
    media?: {
      filename?: string;
      store?: string;
      mobile?: string;
    };
  };

  locationInfo: any;
};

export function initPoolwerx(config: Config, Alpine: any) {
  return {
    isLoading: false,
    isMapLoaded: false,
    googleAutocompleteOptions: config?.mapConfig?.googleAutocompleteOptions || {
      types: ["(regions)"],
      componentRestrictions: { country: "au" },
    },
    setMyPoolwerx: false,
    showMore: false,
    viewAllOnMobile: false,
    mobileLimit: 25,
    selectedPoolwerx: {},
    locationData: [],
    tempLocationData: config?.locationData || [],
    map: "",
    marker: null,
    shopMarkers: [],
    currentMarker: null,
    currentInfoLocation: {
      lat: 0,
      lng: 0,
    },
    serviceOfferings: [
      {
        name: "Cleaning & Maintenance",
        url: "/services/cleaning-maintenance/ ",
      },
      {
        name: "Equipment Inspections & Repairs",
        url: "/services/equipment-repairs/",
      },
      {
        name: "Equipment & Installation",
        url: "/services/equipment-repairs/",
      },
      {
        name: "Products & Supplies",
        url: "/shop/",
      },
    ],
    location: null,
    hasSearched: false,
    isInputEmpty: true,
    infoWindow: null,
    initialRadius: !Number.isNaN(Number(config?.locationInfo?.initial_radius))
      ? Number(config?.locationInfo?.initial_radius)
      : 20,
    radius: !Number.isNaN(Number(config?.locationInfo?.initial_radius))
      ? Number(config?.locationInfo?.initial_radius)
      : 20,
    mapMarkerImage: config?.mapConfig?.media?.filename || null,
    storeImage: config?.mapConfig?.media?.store || null,
    mobileImage: config?.mapConfig?.media?.mobile || null,
    initialLatitude: !Number.isNaN(Number(config?.locationInfo?.initial_latitude))
      ? Number(config?.locationInfo?.initial_latitude)
      : 0,
    initialLongitude: !Number.isNaN(Number(config?.locationInfo?.initial_longitude))
      ? Number(config?.locationInfo?.initial_longitude)
      : 0,
    zoom: !Number.isNaN(Number(config?.locationInfo?.initial_zoom)) ? Number(config?.locationInfo?.initial_zoom) : 4.8,
    noResults: false,
    capitalCity: config?.locationInfo?.capital_city_name,
    capitalStartPostcode: !Number.isNaN(Number(config?.locationInfo?.capital_start_postcode))
      ? Number(config?.locationInfo?.capital_start_postcode)
      : 2000,
    capitalEndPostcode: !Number.isNaN(Number(config?.locationInfo?.capital_end_postcode))
      ? Number(config?.locationInfo?.capital_end_postcode)
      : 2558,
    locationsByStateAndPlace: [],
    searchNearestLocation: config?.locationInfo?.search_nearest_location,
    currentLocality: "",
    currentPostCode: "",
    currentState: "",
    serviceType: [
      {
        label: "Pool Shop",
        value: "Retail",
      },
      {
        label: "Mobile Service",
        value: "Mobile Only",
      },
    ],
    filterOptions: {
      state: "",
      type: "",
    },
    async init() {
      // await fetchLocationData();
      try {
        this.isLoading = true;
        await initmap();
        await this.initPoolLocationsMap(
          [...this.tempLocationData],
          this.initialLatitude && this.initialLongitude ? false : true,
          false,
        );

        this.isMapLoaded = true;

        // Check URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const address = urlParams.get("address");
        const lat = urlParams.get("lat");
        const lng = urlParams.get("lng");

        if (address && lat && lng) {
          this.$refs.addressAutocomplete.value = address;
          const location = {
            formatted_address: address,
            geometry: {
              location: {
                lat: function () {
                  return parseFloat(lat);
                },
                lng: function () {
                  return parseFloat(lng);
                },
              },
            },
          };
          this.setLocation(location, 14);
        } else if (urlParams.get("location_category")) {
          // get url category and scroll into view
          const locationCategory = urlParams.get("location_category");
          setTimeout(() => {
            const findLocationDropdown = document.querySelector(
              `li[data-state-name='${locationCategory?.toString().trim() || "no"}']`,
            );
            if (findLocationDropdown) {
              // scroll into view with header offset
              const headerOffset = window.innerWidth > 1024 ? 180 : 220;
              const elementPosition = findLocationDropdown.getBoundingClientRect().top + window.scrollY;
              const offsetPosition = elementPosition - headerOffset;
              window.scrollTo({
                top: offsetPosition,
                behavior: "smooth",
              });
            }
          }, 500);
        }

        this.parseAndFormatLocationDataToState(config.locationData);
      } catch (error) {
        console.error("init fetch error", error);
      } finally {
        this.isLoading = false;
      }
    },
    kmToMiles(km: any) {
      return isNaN(km) || km == null ? 0 : +(km * 0.621371).toFixed(1);
    },
    getDistanceParsed(distance: any) {
      if (!distance) {
        return "";
      }
      const distanceValue =
        this.contentRegion && this.contentRegion.toLowerCase() === "us"
          ? this.kmToMiles(distance) + " miles"
          : distance + " km";
      return distanceValue;
    },
    async locationSearchDataLayer(event: string, location: any) {
      const results = [];
      let locationCount = 1;
      for (let location of this.locationData) {
        results.push({
          store_id: location?.id || "",
          store_name: location?.name || "",
          search_position: locationCount,
          distance_to_location: location?.distance + "km",
          store_service_type: location.type,
        });
        locationCount += 1;
      }
      const dataLayerObject = {
        input_location: location?.formatted_address,
        service_type: this.filterOptions.type || "",
        search_result_location_count: this.locationData.length,
        search_result_rankings: [...results],
      };
      await this.$store.datalayer.datalayerPage(event, dataLayerObject);
    },
    checkIfCurrentPoolwerx() {
      if (
        this.$store?.currentPool?.currentPoolData &&
        this.currentInfoLocation &&
        this.$store?.currentPool?.currentPoolData?.lat === this.currentInfoLocation?.lat &&
        this.$store?.currentPool?.currentPoolData?.lng === this.currentInfoLocation?.lng
      ) {
        return true;
      }
      return false;
    },

    parseAndFormatLocationDataToState(locations: any) {
      this.locationsByStateAndPlace.splice(0);
      const tempLocations: any[] = [];
      for (let location of locations) {
        location.city =
          location.country &&
          (location.country.toLowerCase() === "usa" || location.country.toLowerCase() === "new zealand") &&
          location.marketingCityName
            ? location.marketingCityName
            : location.city;
        const findState = tempLocations.findIndex((filteredLocation) => {
          return filteredLocation.name === location.state;
        });
        if (findState > -1) {
          const findCityIndex = tempLocations[findState].cities.findIndex((filteredCity) => {
            return filteredCity.name === location.city;
          });
          if (findCityIndex > -1) {
            tempLocations[findState].cities[findCityIndex].locations.push({ ...location });
          } else {
            tempLocations[findState].cities.push({
              type: "city",
              name: location.city,
              url: location.url,
              locations: [{ ...location }],
            });
          }
        } else {
          tempLocations.push({
            type: "state",
            open: false,
            name: location.state,
            shortName: getStateShortForm(location.state),
            cities: [
              {
                type: "city",
                name: location.city,
                url: location.url,
                locations: [{ ...location }],
              },
            ],
          });
        }
      }

      const finalLocations = tempLocations
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((state) => {
          return { ...state, cities: [...state.cities.sort((c, d) => c.name.localeCompare(d.name))] };
        });
      this.locationsByStateAndPlace.push(...finalLocations);
    },

    showAllLocations() {
      this.filterOptions.state = "";
      this.applyAllFilters(this.filterOptions.type ? true : false);
    },

    get filteredLocations() {
      let allLocations = [];

      // filter by state if selected
      const findState = this.locationsByStateAndPlace.findIndex((loc) => {
        return loc.shortName === this.filterOptions.state;
      });

      if (findState > -1) {
        // Init only the markers for the state
        for (let city of this.locationsByStateAndPlace[findState].cities) {
          allLocations.push(...city.locations);
        }
      } else {
        allLocations.push(...this.tempLocationData);
      }

      // filter by type if selected
      if (this.filterOptions.type) {
        allLocations = allLocations.filter((location) => {
          return location.type === this.filterOptions.type;
        });
      }

      if (this.filterOptions.state || this.filterOptions.type) return allLocations;

      return [];
    },

    applyAllFilters(showLocationList: boolean) {
      // Remove All Existing Markers
      for (let marker of this.shopMarkers) {
        marker.setMap(null);
      }

      // show all filtered location
      const filteredLoc = this.filteredLocations;

      if (filteredLoc.length > 0) {
        filteredLoc.forEach((loc) => {
          delete loc.distance;
        });
        this.initPoolLocationsMap([...filteredLoc], true, showLocationList);
      } else {
        this.tempLocationData.forEach((loc) => {
          delete loc.distance;
        });
        this.initPoolLocationsMap([...this.tempLocationData], true, false);
      }

      // close sidebar
      this.$dispatch("close-modal", "open-location-filters");

      // reset location text value
      this.$refs.addressAutocomplete.value = "";

      // hide error message
      this.noResults = false;
    },

    scrollToAllLocations() {
      const allLocations = this.$refs?.mapAllLocations;

      if (allLocations) {
        window.scrollTo({
          top: allLocations?.offsetTop - 80,
          behavior: "smooth",
        });
      }
    },

    clearAllFilters() {
      this.filterOptions.state = "";
      this.filterOptions.type = "";

      this.initPoolLocationsMap([...this.tempLocationData], true, false);

      // close sidebar
      this.$dispatch("close-modal", "open-location-filters");

      // apply filter after clearing
      this.applyAllFilters(false);

      // hide error message
      this.noResults = false;
    },

    async showLocationByCity(city) {
      // Anchor to map
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "smooth",
      });

      this.initPoolLocationsMap([...city.locations], true, true);

      // set first search to true
      this.noResults = false;
    },

    parseLocationURL(state: string, city: string) {
      if (state && city) {
        return "/locations/" + city.toLowerCase().replaceAll(" ", "-") + "/";
      }
      return "";
    },
    returnHoursFormat(day: any, key: string) {
      if (day.open || day.close) {
        return `${this.parseDatToShortForm(key)} ${day.open ? day.open : ""} - ${day.close ? day.close : ""}`;
      }
      return "";
    },
    parseDatToShortForm(name: string) {
      if (name.length > 3) {
        return name.substring(0, 3);
      }
      return "";
    },
    returnFirstHours(hours: any) {
      if (hours) {
        let firstObject = null;
        for (const hour in hours) {
          if (hours[hour].open || hours[hour].close) {
            firstObject = { key: hour, obj: hours[hour] };
            break;
          }
        }
        return firstObject;
      }
      return null;
    },

    // Load Google Maps API using importLibrary
    async loadGoogleMapsApi() {
      const { Map, InfoWindow } = (await google.maps.importLibrary("maps")) as google.maps.MapsLibrary;
      const { Marker } = (await google.maps.importLibrary("marker")) as google.maps.MarkerLibrary;

      return { Map, InfoWindow, Marker };
    },
    async initPoolLocationsMap(locations: any[], autoZoom: boolean, setLocationData: boolean) {
      const { Map, Marker } = await this.loadGoogleMapsApi();

      // initialize map
      const map = new Map(this.$refs?.map as HTMLElement, {
        center: { lat: this.initialLatitude, lng: this.initialLongitude },
        zoom: this.zoom,
        // mapId: config?.mapConfig?.mapId || "map",
        mapTypeControl: false,
        panControl: false,
        streetViewControl: false,
        zoomControl: true,
        styles: [
          {
            featureType: "landscape",
            stylers: [
              {
                hue: "#FFBB00",
              },
              {
                saturation: 43.400000000000006,
              },
              {
                lightness: 37.599999999999994,
              },
              {
                gamma: 1,
              },
            ],
          },
          {
            featureType: "landscape.natural",
            elementType: "geometry",
            stylers: [
              {
                visibility: "off",
              },
            ],
          },
          {
            featureType: "landscape.natural.landcover",
            elementType: "geometry",
            stylers: [
              {
                color: "#fffefa",
              },
              {
                visibility: "on",
              },
            ],
          },

          {
            featureType: "road.highway",
            stylers: [
              {
                hue: "#FFC200",
              },
              {
                saturation: -61.8,
              },
              {
                lightness: 45.599999999999994,
              },
              {
                gamma: 1,
              },
            ],
          },
          {
            featureType: "road.arterial",
            stylers: [
              {
                hue: "#FF0300",
              },
              {
                saturation: -100,
              },
              {
                lightness: 51.19999999999999,
              },
              {
                gamma: 1,
              },
            ],
          },
          {
            featureType: "road.local",
            stylers: [
              {
                hue: "#FF0300",
              },
              {
                saturation: -100,
              },
              {
                lightness: 52,
              },
              {
                gamma: 1,
              },
            ],
          },
          {
            featureType: "water",
            stylers: [
              {
                color: "#96c4cf",
              },
              {
                saturation: 15,
              },
              {
                lightness: -10,
              },
              {
                visibility: "on",
              },
            ],
          },
          {
            featureType: "poi",
            stylers: [
              {
                hue: "#00FF6A",
              },
              {
                saturation: -1.0989010989011234,
              },
              {
                lightness: 11.200000000000017,
              },
              {
                gamma: 1,
              },
            ],
          },
          {
            featureType: "poi",
            elementType: "labels.icon",
            stylers: [
              {
                visibility: "off",
              },
            ],
          },
        ],
      });
      this.map = map;

      this.infoWindow = new google.maps.InfoWindow();

      const vm = this;

      // exectues on info window open
      google.maps.event.addListener(this.infoWindow, "domready", function () {
        const findInfoBoxParent = document.querySelector(".infoBox-Parent");
        if (findInfoBoxParent) {
          // attach a class at the top for further styling
          const findClosestParent = findInfoBoxParent.closest('[role="dialog"]');
          if (findClosestParent) {
            findClosestParent.classList.add("infoBox-Main");
          }

          // attach event for set my poolwrex
          function checkAndReplaceColors() {
            const findTopButton = document.querySelector(".infoBox-Main .infoWindowSetPoolwrex");

            const findSpan = findTopButton.querySelector("span");
            if (findSpan) findSpan.innerText = "View Location Details";

            // uncomment below for set as my poolwerx functionality
            // const currentTrue = vm.checkIfCurrentPoolwerx();
            // if (!findTopButton) {
            //   return;
            // }
            // if (currentTrue) {
            //   findTopButton.classList.remove("bg-lightBlue-300");
            //   findTopButton.classList.add("bg-charcoal-50");
            //   const findSpan = findTopButton.querySelector("span");
            //   if (findSpan) findSpan.innerText = "Change My Poolwerx";
            // } else {
            //   findTopButton.classList.add("bg-lightBlue-300");
            //   findTopButton.classList.remove("bg-charcoal-50");
            //   const findSpan = findTopButton.querySelector("span");
            //   if (findSpan) findSpan.innerText = "Set as My Poolwerx";
            // }
          }
          checkAndReplaceColors();
          const setMyPoolwerxButton = findInfoBoxParent.querySelector(".infoWindowSetPoolwrex");
          if (setMyPoolwerxButton) {
            setMyPoolwerxButton.addEventListener("click", function (ev) {
              checkAndReplaceColors();

              // const currTarget = ev?.currentTarget;
              // setTimeout(function () {
              //   const checkIfSelected = vm.checkIfCurrentPoolwerx();
              //   if (checkIfSelected) {
              //     vm.$dispatch("open-modal", "find-a-poolwerx-modal");
              //     vm.$dispatch("close-set-location");
              //   } else {
              //     vm.setMyPool(Number(currTarget?.dataset.lat), Number(currTarget?.dataset.lng));
              //     vm.$dispatch("open-set-location");
              //   }
              //   checkAndReplaceColors();
              //   vm.setMyPoolwerx = !vm.setMyPoolwerx;
              // }, 10);
            });
          }

          // attach event for Request A Service
          // const findRequestAService = document.querySelector(".infoBox-Main button.infobox-requestCTA");
          // if (findRequestAService) {
          //   console.log("running event listner for request a service");
          //   findRequestAService.addEventListener("click", function (ev) {
          //     ev.preventDefault();
          //     vm.$dispatch("open-modal", "service-form-modal");
          //   });
          // }

          // attach close event
          const findCloseButton = document.querySelector(".infoBox-Main .infoBoxClose");
          if (findCloseButton) {
            findCloseButton.addEventListener("click", function () {
              vm.infoWindow.close();
            });
          }

          // attach text for Hours Heading
          const findHoursButtonText = document.querySelector(".infoBox-Main .hoursButtonText");
          const findHoursButtonIcon = document.querySelector(".infoBox-Main .hoursButtonIcon");
          const findHoursButtonContent = document.querySelector(".infoBox-Main .hoursButtonContent");

          if (findHoursButtonText && findHoursButtonIcon && findHoursButtonContent) {
            const daysObject = JSON.parse(findHoursButtonText.dataset.days.replaceAll("'", '"'));

            const findFirstObject = vm.returnFirstHours(daysObject);

            const findMain = document.querySelector(".infoBox-Main .infoboxHoursMain");

            // check if content exists for hours
            if (findFirstObject && findMain) {
              findMain.classList.remove("hidden");
              // set Button Text
              const buttonText = vm.returnHoursFormat(findFirstObject.obj, findFirstObject.key);

              findHoursButtonText.innerText = buttonText;

              findHoursButtonIcon.classList.remove("hidden");
              if (!buttonText) {
                findHoursButtonIcon.classList.add("hidden");
              }

              findHoursButtonText.parentElement?.addEventListener("click", function (ev) {
                const findContent = document.querySelector(".infoBox-Main .hoursButtonContent");
                const findHoursIcon = document.querySelector(".infoBox-Main .hoursButtonIcon");
                if (!findContent?.classList.contains("opened")) {
                  findContent?.classList.add("opened");
                  findContent.style.height = "auto";
                  findHoursIcon?.classList.add("transform", "rotate-180");
                } else {
                  findContent?.classList.remove("opened");
                  findContent.style.height = 0;
                  findHoursIcon?.classList.remove("transform", "rotate-180");
                }
              });

              // set Button Content
              const content = Object.keys(daysObject)
                .map((day, index) => {
                  if (index > 0) {
                    return `<li class="capitalize" > ${vm.returnHoursFormat(daysObject[day], day)} </li>`;
                  }
                })
                .join("");
              findHoursButtonContent.innerHTML = content;
            } else if (findMain) {
              findMain.classList.add("hidden");
            }
          }
        }
      });

      // create and set all markers
      this.shopMarkers.splice(0);
      const markers = locations?.map((location) => {
        const marker = new Marker({
          position: {
            lat: parseFloat(location.lat),
            lng: parseFloat(location.lng),
          },
          icon: location?.type == "Mobile Only" ? this.mobileImage : this.storeImage, // icon of marker,
          map: map,
        });

        this.shopMarkers.push(marker);

        google.maps.event.addListener(marker, "click", function (data) {
          vm.setAndOpenInfoWindow(location);
        });
        return marker;
      });

      // Add a marker clusterer to manage the markers.
      const clusterStyles = [
        {
          textColor: "#00728D",
          textSize: 16,
          textWeight: "600",
          levels: [
            {
              min: 0,
              max: 10,
              color: "#fff", // Green for small clusters
              radius: 60,
            },
            {
              min: 11,
              max: 30,
              color: "#fff", // Blue for medium clusters
              radius: 60,
            },
            {
              min: 31,
              max: Number.MAX_VALUE,
              color: "#fff", // Red for large clusters
              radius: 60,
            },
          ],
        },
      ];

      // Custom cluster renderer
      const clusterRenderer = {
        render: function ({ count, position }) {
          // Determine which style to use based on count
          const style = clusterStyles[0].levels.find((level) => count >= level.min && count <= level.max);

          // Create the cluster marker
          const marker = new google.maps.Marker({
            position: position,
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              fillColor: style.color,
              fillOpacity: 1,
              strokeColor: "#00728D",
              strokeWeight: 2,
              strokeOpacity: 1,
              scale: style.radius / 3,
            },
            label: {
              text: count.toString(),
              color: clusterStyles[0].textColor,
              fontSize: `${clusterStyles[0].textSize}px`,
            },
          });

          return marker;
        },
      };

      const cluster = new MarkerClusterer({ map, markers, renderer: clusterRenderer });
      if (autoZoom) {
        // Get the bounds of all markers in the cluster
        const bounds = new google.maps.LatLngBounds();
        markers.forEach((marker) => {
          bounds.extend(marker.getPosition());
        });
        // Fit the map to the bounds
        map.fitBounds(bounds);
        //map.setZoom(12);
      }
      this.locationData.splice(0);
      if (setLocationData) {
        this.locationData.push(...locations);
      }
    },

    setAndOpenInfoWindow(location) {
      let findMarker = null;
      this.currentInfoLocation.lat = location.lat;
      this.currentInfoLocation.lng = location.lng;
      for (let marker of this.shopMarkers) {
        if (marker.position.lat() === location.lat && marker.position.lng() === location.lng) {
          findMarker = marker;
          this.currentMarker = findMarker;
          break;
        }
      }
      // x-on:click="triggerButtonDataLayer($event, '${location.id}','${location.name}','${location.distance + "km"}', '${this?.$refs?.addressAutocomplete?.value || ""}', '${location.type}')"
      if (this.infoWindow && this.map && findMarker) {
        this.infoWindow.setContent(`
          <div class="w-[359px] infoBox-Parent font-sans">
          <a
           href="${location.url.startsWith("/") ? location.url : "/" + location.url}"
              data-lat="${location.lat}"
              data-lng="${location.lng}"
            class="infoWindowSetPoolwrex flex w-full transform items-center justify-center bg-lightBlue-300 py-3"
          >
           <svg width="12" height="14" viewBox="0 0 12 14" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M8.00195 5.79939C8.00195 6.30861 7.79124 6.79697 7.41617 7.15704C7.04109 7.51711 6.53239 7.71939 6.00195 7.71939C5.47152 7.71939 4.96281 7.51711 4.58774 7.15704C4.21267 6.79697 4.00195 6.30861 4.00195 5.79939C4.00195 5.29018 4.21267 4.80182 4.58774 4.44175C4.96281 4.08168 5.47152 3.87939 6.00195 3.87939C6.53239 3.87939 7.04109 4.08168 7.41617 4.44175C7.79124 4.80182 8.00195 5.29018 8.00195 5.79939Z" stroke="#333333" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M11 5.8C11 10.3709 6 13 6 13C6 13 1 10.3709 1 5.8C1 4.52696 1.52678 3.30606 2.46447 2.40589C3.40215 1.50571 4.67392 1 6 1C7.32608 1 8.59785 1.50571 9.53553 2.40589C10.4732 3.30606 11 4.52696 11 5.8Z" stroke="#333333" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>

            <span class="pl-1.5 text-xs font-semibold tracking-tight"> Set as My Poolwerx </span>
          </a>
            <div class="border border-solid border-cardBorder px-3.5 py-4 pb-8">
              <div class="flex flex-wrap justify-between">
                <div class="w-[185px] text-base font-bold">${location?.name || ""}</div>
                <div class="flex items-center space-x-1.5">
                <span class="${location.type === "Mobile Only" ? "hidden" : "flex"} h-6 w-6 items-center"><svg width="16" height="14" viewBox="0 0 16 14" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path
  d="M13.781 5.70386V12.4002C13.781 12.5593 13.7169 12.7119 13.6027 12.8244C13.4886 12.9369 13.3338 13.0001 13.1724 13.0001H2.82683C2.66542 13.0001 2.51063 12.9369 2.39651 12.8244C2.28238 12.7119 2.21826 12.5593 2.21826 12.4002V5.70386"
  stroke="#333333"
  stroke-width="0.8"
  stroke-linecap="round"
  stroke-linejoin="round"></path>
  <path
  d="M3.43701 7.59839H8.30552V11.1979H3.43701V7.59839Z"
  stroke="#333333"
  stroke-width="0.8"
  stroke-linecap="round"
  stroke-linejoin="round"></path>
  <path
  d="M12.5619 12.9977H9.51904V7.89835C9.51904 7.8188 9.5511 7.7425 9.60816 7.68625C9.66523 7.62999 9.74262 7.59839 9.82332 7.59839H12.2576C12.3383 7.59839 12.4157 7.62999 12.4727 7.68625C12.5298 7.7425 12.5619 7.8188 12.5619 7.89835V12.9977Z"
  stroke="#333333"
  stroke-width="0.8"
  stroke-linecap="round"
  stroke-linejoin="round"></path>
  <path
  d="M13.9512 1.33176C13.9007 1.23212 13.8231 1.14831 13.727 1.08972C13.6309 1.03113 13.5201 1.00006 13.4072 1H2.59664C2.48365 1.00006 2.37291 1.03113 2.27682 1.08972C2.18073 1.14831 2.10309 1.23212 2.05258 1.33176L1.00342 3.39969H15.0004L13.9512 1.33176Z"
  stroke="#333333"
  stroke-width="0.8"
  stroke-linecap="round"
  stroke-linejoin="round"></path>
  <path
  d="M14.9975 4.0008C15.0099 4.3539 14.9115 4.70219 14.7158 4.99815C14.52 5.29411 14.2364 5.52334 13.9037 5.65455C13.5709 5.78577 13.2052 5.81259 12.8564 5.73136C12.5076 5.65013 12.1927 5.4648 11.9546 5.20065C11.7576 5.52917 11.4847 5.80728 11.1583 6.01242C10.8318 6.21755 10.4609 6.34395 10.0756 6.38135C9.69028 6.41874 9.30146 6.36609 8.94067 6.22766C8.57988 6.08923 8.25726 5.86892 7.99898 5.5846C7.74071 5.86892 7.41809 6.08923 7.0573 6.22766C6.69651 6.36609 6.30769 6.41874 5.9224 6.38135C5.5371 6.34395 5.16618 6.21755 4.8397 6.01242C4.51322 5.80728 4.24038 5.52917 4.04332 5.20065C3.80515 5.46445 3.49028 5.64947 3.1416 5.7305C2.79291 5.81153 2.42737 5.78463 2.09475 5.65347C1.76213 5.52231 1.47861 5.29327 1.2828 4.99753C1.08699 4.7018 0.98842 4.35376 1.0005 4.0008V3.40088H14.9975V4.0008Z"
  stroke="#333333"
  stroke-width="0.8"
  stroke-linecap="round"
  stroke-linejoin="round"></path>
  <path
  d="M4.04639 5.19946V3.39969L4.65495 1"
  stroke="#333333"
  stroke-width="0.8"
  stroke-linecap="round"
  stroke-linejoin="round"></path>
  <path
  d="M7.99951 5.58641V3.39969V1"
  stroke="#333333"
  stroke-width="0.8"
  stroke-linecap="round"
  stroke-linejoin="round"></path>
  <path
  d="M11.9557 5.19946V3.39969L11.3472 1"
  stroke="#333333"
  stroke-width="0.8"
  stroke-linecap="round"
  stroke-linejoin="round"></path>
  </svg>
  </span>
                <span class="flex h-6 w-6 items-center"><svg width="20" height="12" viewBox="0 0 20 12" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M5.66504 9.38428H13.5504" stroke="#333333" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"
  ></path>
  <path
  d="M16.7024 9.38492H17.4909C17.9092 9.38492 18.3103 9.21472 18.6061 8.91176C18.9018 8.60881 19.068 8.19792 19.068 7.76948V6.5579C19.0681 6.31523 19.0022 6.07734 18.8777 5.8709C18.7532 5.66445 18.575 5.49763 18.3631 5.38913L16.7024 4.5386L15.1482 1.88524C14.9007 1.46273 14.5507 1.11306 14.1321 0.870305C13.7135 0.627547 13.2407 0.49997 12.7597 0.5H3.29725C2.85955 0.500138 2.43657 0.661923 2.10591 0.955678C1.77524 1.24943 1.55906 1.65546 1.49702 2.09928L0.931641 6.15404V8.5772C0.931641 8.79142 1.01472 8.99686 1.1626 9.14834C1.31048 9.29982 1.51105 9.38492 1.72018 9.38492H2.50872"
  stroke="#333333"
  stroke-width="0.8"
  stroke-linecap="round"
  stroke-linejoin="round"></path>
  <path
  d="M13.5498 9.38473C13.5498 9.81317 13.716 10.2241 14.0117 10.527C14.3075 10.83 14.7086 11.0002 15.1269 11.0002C15.5451 11.0002 15.9463 10.83 16.242 10.527C16.5378 10.2241 16.704 9.81317 16.704 9.38473C16.704 8.95629 16.5378 8.54539 16.242 8.24244C15.9463 7.93949 15.5451 7.76929 15.1269 7.76929C14.7086 7.76929 14.3075 7.93949 14.0117 8.24244C13.716 8.54539 13.5498 8.95629 13.5498 9.38473Z"
  stroke="#333333"
  stroke-width="0.8"
  stroke-linecap="round"
  stroke-linejoin="round"></path>
  <path
  d="M2.50537 9.38473C2.50537 9.81317 2.67153 10.2241 2.96729 10.527C3.26304 10.83 3.66418 11.0002 4.08245 11.0002C4.50071 11.0002 4.90185 10.83 5.19761 10.527C5.49337 10.2241 5.65952 9.81317 5.65952 9.38473C5.65952 8.95629 5.49337 8.54539 5.19761 8.24244C4.90185 7.93949 4.50071 7.76929 4.08245 7.76929C3.66418 7.76929 3.26304 7.93949 2.96729 8.24244C2.67153 8.54539 2.50537 8.95629 2.50537 9.38473Z"
  stroke="#333333"
  stroke-width="0.8"
  stroke-linecap="round"
  stroke-linejoin="round"></path>
  <path d="M11.187 0.5V9.38492" stroke="#333333" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"
  ></path>
  <path
  d="M2.66156 3.59845C2.64278 3.71411 2.64882 3.83257 2.67924 3.9456C2.70967 4.05863 2.76375 4.16353 2.83773 4.25299C2.91172 4.34246 3.00383 4.41435 3.10767 4.46368C3.21151 4.513 3.32459 4.53858 3.43905 4.53864H8.54326C8.72991 4.53855 8.91048 4.47064 9.05285 4.347C9.19521 4.22335 9.29015 4.05199 9.32076 3.86338L9.45244 3.05566C9.47121 2.94 9.46518 2.82154 9.43476 2.70851C9.40433 2.59548 9.35025 2.49059 9.27626 2.40113C9.20228 2.31166 9.11017 2.23977 9.00633 2.19044C8.90249 2.14111 8.78941 2.11553 8.67494 2.11548H3.57074C3.38409 2.11557 3.20352 2.18347 3.06115 2.30712C2.91878 2.43076 2.82385 2.60213 2.79324 2.79073L2.66156 3.59845Z"
  stroke="#333333"
  stroke-width="0.8"
  stroke-linecap="round"
  stroke-linejoin="round"></path>
  <path d="M19.0673 6.96167H17.4902" stroke="#333333" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"
  ></path>
  <path d="M16.7068 4.53906H11.187" stroke="#333333" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"
  ></path>
  </svg>
  </span>
  <span class="pl-3 infoBoxClose cursor-pointer">
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clip-path="url(#clip0_15317_29254)">
<path d="M0.8125 0.8125L15.1875 15.1875" stroke="black" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M15.1875 0.8125L0.8125 15.1875" stroke="black" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<defs>
<clipPath id="clip0_15317_29254">
<rect width="16" height="16" fill="white"/>
</clipPath>
</defs>
</svg>

  </span>
                </div>
              </div>
              <div class="text-xs leading-6">${location?.full_address || ""}</div>
               <a x-on:click="triggerButtonDataLayer($event, '${location.id}','${location.name}','${location.distance + "km"}', '${this?.$refs?.addressAutocomplete?.value || ""}', '${location.type}', ${location.lat}, ${location.lng})" target="_blank" href="https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}" class="${location.type === "Mobile Only" ? "hidden" : "flex"} items-center font-semibold text-xs leading-6 text-darkTeal"><span class="mr-1">Get Directions</span><svg width="12" height="20" viewBox="0 0 12 20" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M6.68927 10.0693L6.75593 10L6.68927 9.93068L3.13874 6.23883L4.19141 5.14426L8.86126 10L4.19141 14.8557L3.13874 13.7612L6.68927 10.0693Z" fill="#007F98" stroke="white" stroke-width="0.2"/>
</svg>
</a>
              <div class="mb-5 mt-3 flex space-x-5">
                <div class="flex w-5/12 flex-col text-xs">
                  <div class="font-semibold">Services:</div>
                  <div>${location.type !== "Mobile Only" ? "Retail | Mobile" : "Mobile Only"}</div>
                  <a
                  x-on:click="triggerButtonDataLayer($event, '${location.id}','${location.name}','${location.distance + "km"}', '${this?.$refs?.addressAutocomplete?.value || ""}', '${location.type}', ${location.lat}, ${location.lng})"
                    href="${location.url.startsWith("/") ? location.url : "/" + location.url}"
                    data-state="${location.state}"
                    data-name="${location.name}"
                    class="viewDetailsURL flex gap-x-0.5 items-center text-xs font-semibold leading-6 text-darkTeal"
                    ><span class="mr-1">View Details</span><svg
                      width="12"
                      height="20"
                      viewBox="0 0 12 20"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M6.68927 10.0693L6.75593 10L6.68927 9.93068L3.13874 6.23883L4.19141 5.14426L8.86126 10L4.19141 14.8557L3.13874 13.7612L6.68927 10.0693Z"
                        fill="#007F98"
                        stroke="white"
                        stroke-width="0.2"></path>
                    </svg>
                  </a>
                </div>
                <div class="flex w-7/12 flex-col text-xs infoboxHoursMain">
                  <div>
                      <div class="mb-1 font-semibold">Business hours:</div>
                      <button
                        class="flex w-full items-center justify-start text-start text-xs"
                      >
                        <span
                          class="capitalize hoursButtonText"
                          data-days="${JSON.stringify(location.hours).replaceAll('"', "'")}"
                        ></span>
                        <span
                          class="ml-1 block text-charcoal hoursButtonIcon">
                         <svg width="11" height="6" viewBox="0 0 11 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M5.14406 3.68927L5.21338 3.75593L5.2827 3.68927L8.97455 0.138741L10.0691 1.19141L5.21338 5.86126L0.357642 1.1914L1.45221 0.138741L5.14406 3.68927Z" fill="#333333" stroke="white" stroke-width="0.2"/>
                            </svg>
                          </span>
                      </button>
                      <ul style="height: 0" class="overflow-hidden hoursButtonContent" >
                      </ul>
                    </div>
                </div>
            </div>
            <div class="flex justify-between space-x-3">
              <button
                @click="($event)=>{triggerButtonDataLayer($event, '${location.id}','${location.name}','${location.distance + "km"}', '${this?.$refs?.addressAutocomplete?.value || ""}', '${location.type}', ${location.lat}, ${location.lng});$dispatch('open-modal', 'service-form-modal');}"
                class="infobox-requestCTA w-/12 ${location?.requestCta?.url && location?.requestCta?.text ? "" : "hidden "}mr-0.5 inline-block rounded-full border border-solid border-cranberry-400 px-3 py-2.5 text-center align-top text-sm font-semibold leading-5 text-cranberry-400 no-underline transition-colors duration-300 ease-linear desk:hover:border-cranberry-400 desk:hover:bg-cranberry-400 desk:hover:text-white"
              >
                <span>${location?.requestCta?.text || ""}</span>
              </button>
           
              <a
                href="${location?.callCta?.url || ""}"
                class="w-/12 ${location?.callCta?.text && location?.callCta?.url ? "" : "hidden "}flex items-center rounded-full border border-solid border-teal bg-transparent px-3 py-2.5 text-center align-top text-sm font-semibold leading-5 text-darkTeal transition-colors duration-300 ease-linear desk:hover:border-darkTeal desk:hover:bg-darkTeal desk:hover:text-white"
                x-on:click="triggerButtonDataLayer($event, '${location.id}','${location.name}','${location.distance + "km"}', '${this?.$refs?.addressAutocomplete?.value || ""}', '${location.type}', ${location.lat}, ${location.lng})"
              >
               <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path
  d="M1 3.30769C1 7.5559 4.41789 11 8.63376 11H9.77882C10.0825 11 10.3738 10.8784 10.5885 10.662C10.8032 10.4457 10.9239 10.1522 10.9239 9.84615V9.14256C10.9239 8.87795 10.7453 8.64718 10.4903 8.58308L8.23935 8.0159C8.01542 7.95949 7.7803 8.0441 7.64239 8.22974L7.14874 8.89282C7.00522 9.08564 6.75738 9.17077 6.53295 9.08769C5.69979 8.77904 4.94317 8.29158 4.31549 7.65909C3.6878 7.02659 3.20406 6.26416 2.89775 5.42462C2.81531 5.19846 2.89979 4.94872 3.09114 4.8041L3.74917 4.30667C3.93391 4.16769 4.01737 3.93026 3.96139 3.70513L3.39853 1.43692C3.36755 1.31215 3.29609 1.20139 3.1955 1.12222C3.0949 1.04306 2.97094 1.00004 2.8433 1H2.14506C1.84137 1 1.55012 1.12157 1.33538 1.33795C1.12064 1.55434 1 1.84783 1 2.15385V3.30769Z"
  stroke="currentColor"
  stroke-width="1.2"
  stroke-linecap="round"
  stroke-linejoin="round"></path>
  </svg>
  
                <span class="pl-1">${location?.callCta?.text || ""}</span>
              </a>
            </div>
            </div>
          </div>
        `);

        this.infoWindow.open(this.map, findMarker);
      }
    },

    async zoomAndCenterPosition(location: any, openInfoBox: boolean, zoomLevel: number) {
      const zoomPostion = new google.maps.LatLng(location.lat, location.lng);

      this.map.setCenter(zoomPostion);
      this.map.setZoom(zoomLevel);

      if (openInfoBox) {
        this.setAndOpenInfoWindow(location);
      }
    },

    initAutocomplete() {
      const autocomplete = new google.maps.places.Autocomplete(
        this.$refs.addressAutocomplete as HTMLInputElement,
        this.googleAutocompleteOptions,
      );
      autocomplete.addListener("place_changed", () => {
        const place = autocomplete.getPlace();

        // console.log("Found Place", place);

        this.radius = this.initialRadius;

        if (place.name.toLowerCase() === this.capitalCity) {
          this.radius = 10;
        }

        // check if the city is capital if yes change radius to 10km
        for (let address of place.address_components) {
          if (
            place.name.toLowerCase() === this.capitalCity ||
            (address.types.includes("postal_code") &&
              parseInt(address.short_name) >= this.capitalStartPostcode &&
              parseInt(address.short_name) <= this.capitalEndPostcode)
          ) {
            this.radius = 10;
          }
        }

        // if city is selected show all location in the city.
        // if (place.address_components.length === 3) this.clearAllFilters();
        this.clearAllFilters();

        // clear the locality and postcode if exists
        this.currentLocality = "";
        this.currentPostCode = "";
        this.currentState = "";

        // retrive the suburb and locatlity of the place to compare if it exists
        const addressEl: HTMLElement = document.createElement("div");
        addressEl.innerHTML = place.adr_address;
        const findLocatlity: HTMLElement | null =
          this.contentRegion.toLowerCase() === "nz"
            ? addressEl.querySelector(".extended-address") || addressEl.querySelector(".locality")
            : addressEl.querySelector(".locality");
        const findPostCode: HTMLElement | null = addressEl.querySelector(".postal-code");
        const findState: HTMLElement | null = addressEl.querySelector(".region");

        const stateNameIndex = place.address_components.findIndex((address) => {
          return findState && address.short_name === findState?.innerText.trim();
        });
        if (stateNameIndex > -1) {
          this.currentState = getStateShortForm(place.address_components[stateNameIndex].long_name);
        }

        if (findLocatlity) {
          this.currentLocality = findLocatlity?.innerText.trim();
        }
        if (findPostCode) {
          this.currentPostCode = findPostCode?.innerText.trim();
        }

        setTimeout(() => {
          this.setLocation(place, 14);
        }, 100);
      });
    },
    async triggerButtonDataLayer(
      event: Event,
      store_id: string,
      store_name: string,
      distance: string,
      formatted_address: string,
      type: string,
      lat: number,
      lng: number,
    ) {
      this.$store.currentPool?.setCurrentPool({
        name: store_name,
        id: store_id,
        distance: distance,
        lat: lat,
        lng: lng,
      });
      await this.$store.datalayer.datalayerPage("location_interaction", {
        interaction_type: event.target ? (event.target as HTMLElement)?.innnerText?.trim() : "",
        store_id: store_id,
        store_name: store_name,
        franchise_id: store_id,
        franchise_name: store_name,
        store_service_type: type,
        distance_to_location: distance,
        search_position: null,
        input_location: formatted_address,
      });
    },
    setLocation(location: any, zoomLevel: number = this.zoom) {
      let priorityIndex = -1;
      let priorityLocation = null;

      // check if a location falls under the recomended subrub from api and show at first if exists
      for (let loc = 0; loc < this.tempLocationData.length; loc++) {
        const tempState = getStateShortForm(this.tempLocationData[loc].state);
        for (let code = 0; code < this.tempLocationData[loc].suburbsAndPostCodes.length; code++) {
          // check if both postcode and location exists
          if (this.currentLocality && this.currentPostCode) {
            const isSuburbMatch = checkDiacriticsMatch(
              this.tempLocationData[loc].suburbsAndPostCodes[code].suburb,
              this.currentLocality,
            );
            const isPostcodeMatch = checkDiacriticsMatch(
              this.tempLocationData[loc].suburbsAndPostCodes[code].postalCode,
              this.currentPostCode,
            );
            if ((this.contentRegion.toLowerCase() === "us" || isSuburbMatch) && isPostcodeMatch) {
              const isStateMatch = checkDiacriticsMatch(tempState.toUpperCase(), this.currentState.toUpperCase());
              if ((this.currentState && isStateMatch) || !this.currentState) {
                console.log("priority index found ", loc);
                priorityIndex = loc;
                break;
              }
            }
          }
          // check if just postcode exists
          else if (this.currentPostCode && !this.currentLocality) {
            const isPostcodeMatch = checkDiacriticsMatch(
              this.tempLocationData[loc].suburbsAndPostCodes[code].postalCode,
              this.currentPostCode,
            );
            if (this.currentPostCode && isPostcodeMatch) {
              const isStateMatch = checkDiacriticsMatch(tempState.toUpperCase(), this.currentState.toUpperCase());
              if ((this.currentState && isStateMatch) || !this.currentState) {
                priorityIndex = loc;
                break;
              }
            }
          }
          // check if just location exists removed to only use postcode
          // else if (this.currentLocality && !this.currentPostCode) {
          //   if (
          //     this.tempLocationData[loc].suburbsAndPostCodes[code].suburb.toUpperCase() ===
          //     this.currentLocality.toUpperCase()
          //   ) {
          //     if (
          //       this.currentState &&
          //       this.tempLocationData[loc].state.toUpperCase() === this.currentState.toUpperCase()
          //     ) {
          //       priorityIndex = loc;
          //       break;
          //     } else if (!this.currentState) {
          //       priorityIndex = loc;
          //       break;
          //     }
          //   }
          // }
        }

        if (priorityIndex > -1) {
          // store the object
          priorityLocation = {
            ...this.tempLocationData[priorityIndex],
            distance: this.calculateDistance(
              location.geometry.location.lat(),
              location.geometry.location.lng(),
              parseFloat(this.tempLocationData[priorityIndex].lat),
              parseFloat(this.tempLocationData[priorityIndex].lng),
            ),
          };
          break;
        }
      }

      this.locationData.splice(0);
      this.locationData.push(...this.tempLocationData);
      const locationData = formatResult(location);

      this.location = locationData;
      if (location.formatted_address) {
        this.$refs.addressAutocomplete.value = location.formatted_address;
      }

      // sort the result by nearest location
      let filteredLocations = [...this.locationData]
        .filter((loc: { lat: string; lng: string; distance?: string }) => {
          const distance = this.calculateDistance(
            location.geometry.location.lat(),
            location.geometry.location.lng(),
            parseFloat(loc.lat),
            parseFloat(loc.lng),
          );
          loc.distance = distance;
          return parseFloat(distance) <= this.radius;
        })
        .sort((a, b) => {
          return a.distance - b.distance;
        });

      if (filteredLocations.length === 0 && this.searchNearestLocation) {
        filteredLocations = [...this.locationData]
          .sort((a, b) => {
            return a.distance - b.distance;
          })
          .splice(0, 5);
      }

      if (priorityLocation) {
        const checkIfPriorityLocationExists = filteredLocations.findIndex((loc) => {
          return loc.id === priorityLocation.id;
        });
        if (checkIfPriorityLocationExists > -1) {
          //remove existing
          filteredLocations.splice(checkIfPriorityLocationExists, 1);
        }
        // add at the start
        filteredLocations.splice(0, 0, priorityLocation);
      }

      this.locationData.splice(0);
      this.locationData.push(...filteredLocations);
      if (filteredLocations.length > 0) {
        const firstFoundLocation = filteredLocations[0];
        this.zoomAndCenterPosition(firstFoundLocation, true, 14);
      } else {
        // zoom out to australia
        this.clearAllFilters();
        // const location = {
        //   lat: this.initialLatitude,
        //   lng: this.initialLongitude,
        // };
        // this.zoomAndCenterPosition(location, false, this.zoom);
      }

      this.noResults = this.locationData.length === 0;

      this.hasSearched = true;
      this.isInputEmpty = false;

      this.locationSearchDataLayer("location_search", location);
    },
    resetStep() {
      this.setMyPoolwerx = false;
      this.$refs.addressAutocomplete.value = "";
      this.isInputEmpty = true;
      this.hasSearched = false;
      this.locationData = [];
      if (this.$store && this.$store.currentPool && this.$store.currentPool.currentPoolData) {
        this.$store.currentPool.currentPoolData.name = "";
      }
    },
    setMyPool(lat: number, lng: number) {
      for (let location of this.tempLocationData) {
        if (location.lat === lat && location.lng === lng) {
          this.selectedPoolwerx = location;
          this.$store.currentPool.setCurrentPool(this.selectedPoolwerx);
          break;
        }
      }
    },
    calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
      const R = 6371;
      const dLat = this.deg2rad(lat2 - lat1);
      const dLon = this.deg2rad(lon2 - lon1);
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distance = R * c;
      return distance.toFixed(1);
    },
    deg2rad(deg) {
      return deg * (Math.PI / 180);
    },
    useCurrentLocation() {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            const location = { lat: latitude, lng: longitude };
            const geocoder = new google.maps.Geocoder();
            geocoder.geocode({ location }, (results: any[], status: string) => {
              if (status === "OK" && results[0]) {
                const place = results[0];
                this.setLocation(place);
              } else {
                console.error("Geocoder failed due to: " + status);
              }
            });
          },
          (error) => {
            console.error("Error getting current location", error);
          },
        );
      } else {
        console.error("Geolocation is not supported by this browser.");
      }
      this.hasSearched = true;
      this.isInputEmpty = false;
    },
    checkInputEmpty() {
      this.isInputEmpty = !this.$refs.addressAutocomplete.value;
    },
  };
}
