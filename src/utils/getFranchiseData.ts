import { getStateLongForm } from "./getStateShortForm";

interface FranchiseLocation {
  id: string | number;
  name: string;
  full_address: string;
  zipCode: string;
  lat: number;
  lng: number;
  phoneNo: string;
  type: string;
  state: string;
  city: string;
  marketingCityName: string;
  hours: any[];
  url: string;
  country: string;
  requestCta?: {
    url: string;
    text: string;
  };
  callCta: {
    url: string;
    text: string;
  };
  suburbsAndPostCodes: any[];
}
const endpoint = import.meta.env.PUBLIC_LOCATION_API_URL;
const apiKey = import.meta.env.PUBLIC_LOCATION_KEY;
const contentRegion = import.meta.env.PUBLIC_CONTENT_REGION;

export const getFranchiseData = async (state: string): Promise<FranchiseLocation[]> => {
  // const getContentRegion = (region: string): string => {
  //   if (region === "au") {
  //     return "USA";
  //   } else if (region === "nz") {
  //     return "New Zealand";
  //   } else if (region === "usa") {
  //     return "USA";
  //   }
  //   return "";
  // };

  const locations: FranchiseLocation[] = [];

  try {
    const response = await fetch(`${endpoint}`, {
      method: "GET",
      headers: { "Content-Type": "application/json", "x-api-key": `${apiKey}` },
    });

    const json = await response.json();

    const franchises = json.franchises;

    franchises.forEach(
      (
        item: {
          fullAddressString: string;
          fullAddress: {
            line1: string;
            line2: string;
            country: string;
            city: any;
            state: any;
            postalCode: any;
            marketingCityName: any;
          };
          id: any;
          name: any;
          lat: any;
          lng: any;
          phoneNo: any;
          type: any;
          state: any;
          url: string;
          hours: any;
          suburbsAndPostCodes: any;
        },
        index: any,
      ) => {
        let full_address =
          item?.fullAddressString ||
          (() => {
            let address = [];
            if (item?.fullAddress?.line1 && item?.type !== "Mobile Only") address.push(item.fullAddress.line1);
            if (item?.fullAddress?.line2 && item?.type !== "Mobile Only") address.push(item.fullAddress.line2);
            if (item?.fullAddress?.city) address.push(item.fullAddress.city);
            if (item?.fullAddress?.state) address.push(item.fullAddress.state);
            if (item?.fullAddress?.postalCode) address.push(item.fullAddress.postalCode);
            return address.join(", ");
          })();

        // Todo maintain log without lat lng
        if (item?.lat && item?.lng) {
          locations.push({
            id: item?.id,
            url: item?.url,
            name: item?.name,
            full_address: full_address,
            zipCode: item?.fullAddress?.postalCode,
            lat: item?.lat,
            lng: item?.lng,
            phoneNo: item?.phoneNo,
            type: item?.type,
            state: item?.fullAddress?.state,
            country: item?.fullAddress?.country,
            city: item?.fullAddress?.city,
            marketingCityName: item?.fullAddress?.marketingCityName,
            hours: item?.hours || [],
            requestCta: {
              url: "#",
              text: "Request a Service",
            },
            callCta: {
              url: "tel:" + item?.phoneNo,
              text: item?.phoneNo,
            },
            suburbsAndPostCodes: item?.suburbsAndPostCodes || [],
          });
        }
      },
    );

    let filteredLocations: any[] = [];

    if (state) {
      filteredLocations = locations.filter((item: FranchiseLocation) => {
        return item.state === state;
      });
    }

    // console.log(locations);

    return filteredLocations.length > 0 ? filteredLocations : locations;
  } catch (error) {
    console.log(error);
  }
  return [];
};
