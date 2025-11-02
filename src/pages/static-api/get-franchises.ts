type Location = {
  url: string;
  id: string;
  name: string;
  fullAddress: {
    line1: string | null;
    line2: string | null;
    city: string;
    marketingCityName: string;
    country: string;
    state: string;
    postalCode: string;
    email: string;
  };
  fullAddressString: string;
  lat: number;
  lng: number;
  phoneNo: string;
  type: string;
  state: string;
  hours: {
    [day: string]: { open: string | null; close: string | null };
  };
  suburbsAndPostCodes: {
    suburb: string;
    postalCode: string;
  }[];
};

const stateToRegion = [
  { code: "ACT", name: "Australian Capital Territory", subdivision: null },
  { code: "NSW", name: "New South Wales", subdivision: null },
  { code: "NT", name: "Northern Territory", subdivision: null },
  { code: "QLD", name: "Queensland", subdivision: null },
  { code: "SA", name: "South Australia", subdivision: null },
  { code: "TAS", name: "Tasmania", subdivision: null },
  { code: "VIC", name: "Victoria", subdivision: null },
  { code: "WA", name: "Western Australia", subdivision: null },
  { code: "N", name: "North Island", subdivision: "Island" },
  { code: "S", name: "South Island", subdivision: "Island" },
  { code: "AUK", name: "Auckland", subdivision: "regional council" },
  { code: "BOP", name: "Bay of Plenty", subdivision: "regional council" },
  { code: "CAN", name: "Canterbury", subdivision: "regional council" },
  { code: "HKB", name: "Hawke's Bay", subdivision: "regional council" },
  { code: "MWT", name: "Manawatu-Wanganui", subdivision: "regional council" },
  { code: "NTL", name: "Northland", subdivision: "regional council" },
  { code: "OTA", name: "Otago", subdivision: "regional council" },
  { code: "STL", name: "Southland", subdivision: "regional council" },
  { code: "TKI", name: "Taranaki", subdivision: "regional council" },
  { code: "WKO", name: "Waikato", subdivision: "regional council" },
  { code: "WGN", name: "Wellington", subdivision: "regional council" },
  { code: "WTC", name: "West Coast", subdivision: "regional council" },
  { code: "CIT", name: "Chatham Islands Territory", subdivision: "special island authority" },
  { code: "GIS", name: "Gisborne District", subdivision: "unitary authority" },
  { code: "MBH", name: "Marlborough District", subdivision: "unitary authority" },
  { code: "NSN", name: "Nelson City", subdivision: "unitary authority" },
  { code: "TAS", name: "Tasman District", subdivision: "unitary authority" },
  { code: "DC", name: "District of Columbia", subdivision: "district" },
  { code: "AS", name: "American Samoa", subdivision: "outlying territory" },
  { code: "GU", name: "Guam", subdivision: "outlying territory" },
  { code: "MP", name: "Northern Mariana Islands", subdivision: "outlying territory" },
  { code: "PR", name: "Puerto Rico", subdivision: "outlying territory" },
  { code: "UM", name: "United States Minor Outlying Islands", subdivision: "outlying territory" },
  { code: "VI", name: "Virgin Islands, U.S.", subdivision: "outlying territory" },
  { code: "AL", name: "Alabama", subdivision: "state" },
  { code: "AK", name: "Alaska", subdivision: "state" },
  { code: "AZ", name: "Arizona", subdivision: "state" },
  { code: "AR", name: "Arkansas", subdivision: "state" },
  { code: "CA", name: "California", subdivision: "state" },
  { code: "CO", name: "Colorado", subdivision: "state" },
  { code: "CT", name: "Connecticut", subdivision: "state" },
  { code: "DE", name: "Delaware", subdivision: "state" },
  { code: "FL", name: "Florida", subdivision: "state" },
  { code: "GA", name: "Georgia", subdivision: "state" },
  { code: "HI", name: "Hawaii", subdivision: "state" },
  { code: "ID", name: "Idaho", subdivision: "state" },
  { code: "IL", name: "Illinois", subdivision: "state" },
  { code: "IN", name: "Indiana", subdivision: "state" },
  { code: "IA", name: "Iowa", subdivision: "state" },
  { code: "KS", name: "Kansas", subdivision: "state" },
  { code: "KY", name: "Kentucky", subdivision: "state" },
  { code: "LA", name: "Louisiana", subdivision: "state" },
  { code: "ME", name: "Maine", subdivision: "state" },
  { code: "MD", name: "Maryland", subdivision: "state" },
  { code: "MA", name: "Massachusetts", subdivision: "state" },
  { code: "MI", name: "Michigan", subdivision: "state" },
  { code: "MN", name: "Minnesota", subdivision: "state" },
  { code: "MS", name: "Mississippi", subdivision: "state" },
  { code: "MO", name: "Missouri", subdivision: "state" },
  { code: "MT", name: "Montana", subdivision: "state" },
  { code: "NE", name: "Nebraska", subdivision: "state" },
  { code: "NV", name: "Nevada", subdivision: "state" },
  { code: "NH", name: "New Hampshire", subdivision: "state" },
  { code: "NJ", name: "New Jersey", subdivision: "state" },
  { code: "NM", name: "New Mexico", subdivision: "state" },
  { code: "NY", name: "New York", subdivision: "state" },
  { code: "NC", name: "North Carolina", subdivision: "state" },
  { code: "ND", name: "North Dakota", subdivision: "state" },
  { code: "OH", name: "Ohio", subdivision: "state" },
  { code: "OK", name: "Oklahoma", subdivision: "state" },
  { code: "OR", name: "Oregon", subdivision: "state" },
  { code: "PA", name: "Pennsylvania", subdivision: "state" },
  { code: "RI", name: "Rhode Island", subdivision: "state" },
  { code: "SC", name: "South Carolina", subdivision: "state" },
  { code: "SD", name: "South Dakota", subdivision: "state" },
  { code: "TN", name: "Tennessee", subdivision: "state" },
  { code: "TX", name: "Texas", subdivision: "state" },
  { code: "UT", name: "Utah", subdivision: "state" },
  { code: "VT", name: "Vermont", subdivision: "state" },
  { code: "VA", name: "Virginia", subdivision: "state" },
  { code: "WA", name: "Washington", subdivision: "state" },
  { code: "WV", name: "West Virginia", subdivision: "state" },
  { code: "WI", name: "Wisconsin", subdivision: "state" },
  { code: "WY", name: "Wyoming", subdivision: "state" },
];

const contentRegion = import.meta.env.PUBLIC_CONTENT_REGION.toLowerCase();
const franchiseFolder = import.meta.env.FC_FOLDER || "locations";
const country = contentRegion === "au" ? "Australia" : contentRegion === "nz" ? "New Zealand" : "USA";
const token = import.meta.env.STORYBLOK_TOKEN;
const version = import.meta.env.STORYBLOK_VERSION || "draft";

export async function GET({ url }) {
  try {
    const franchises = await useStoryblokRawFetchStories(token, contentRegion);
    return new Response(JSON.stringify({ contentRegion: contentRegion, version: version, franchises: franchises }), {
      status: 200,
    });
  } catch (error) {
    console.error("Error fetching from Storyblok:", error);
    return new Response(JSON.stringify({ error: "Failed to fetch stories" }), { status: 500 });
  }
}

const objectToQueryString = (obj: Record<string, any>) => {
  const params = new URLSearchParams();

  Object.keys(obj).forEach((key) => {
    if (key === "filter_query" && typeof obj[key] === "object" && obj[key] !== null) {
      Object.keys(obj[key]).forEach((filterKey) => {
        if (typeof obj[key][filterKey] === "object" && obj[key][filterKey] !== null) {
          Object.keys(obj[key][filterKey]).forEach((nestedKey) => {
            params.append(`filter_query[${filterKey}][${nestedKey}]`, obj[key][filterKey][nestedKey]);
          });
        } else {
          params.append(`filter_query[${filterKey}]`, obj[key][filterKey]);
        }
      });
    } else if (typeof obj[key] === "object" && obj[key] !== null) {
      params.append(key, JSON.stringify(obj[key]));
    } else {
      params.append(key, obj[key]);
    }
  });

  return params.toString();
};

const transformStoriesToLocations = (stories: any[]): Location[] => {
  const defaultHours = {
    monday: { open: null, close: null },
    tuesday: { open: null, close: null },
    wednesday: { open: null, close: null },
    thursday: { open: null, close: null },
    friday: { open: null, close: null },
    saturday: { open: null, close: null },
    sunday: { open: null, close: null },
  };

  const getFullStateName = (code: string) => {
    if (!code) return "";
    for (let state of stateToRegion) {
      if (state.code.toLowerCase() === code.toLowerCase()) {
        return state.name;
      }
    }
    return code;
  };

  const extractBusinessHours = (story: any) => {
    try {
      const locationDetails = story?.content?.body?.find((item: any) => item.component === "location-details");
      if (!locationDetails?.businessHours) return defaultHours;

      const businessHoursSection = locationDetails.businessHours.find(
        (item: any) => item.component === "location_business_hours_partial",
      );
      if (!businessHoursSection?.list || !Array.isArray(businessHoursSection.list)) return defaultHours;

      const hours = { ...defaultHours };
      businessHoursSection.list.forEach((dayInfo: any) => {
        const dayKey = dayInfo?.day?.toLowerCase();
        if (dayKey && hours.hasOwnProperty(dayKey)) {
          hours[dayKey] = {
            open: dayInfo.opening || null,
            close: dayInfo.closing || null,
          };
        }
      });

      return hours;
    } catch (error) {
      console.warn("Error extracting business hours:", error);
      return defaultHours;
    }
  };

  const extractContactInfo = (story: any) => {
    try {
      const locationDetails = story?.content?.body?.find((item: any) => item.component === "location-details");
      if (!locationDetails?.contact) return { email: "", phoneNo: "" };

      const contactSection = locationDetails.contact.find((item: any) => item.component === "location_contact_partial");
      if (!contactSection) return { email: "", phoneNo: "" };

      const email = contactSection.email?.[0]?.email_id?.email || "";
      const phoneInfo = contactSection.phone?.[0];
      const phoneNo = phoneInfo?.display_number || phoneInfo?.number || "";

      return { email, phoneNo };
    } catch (error) {
      console.warn("Error extracting contact info:", error);
      return { email: "", phoneNo: "" };
    }
  };

  const extractType = (story: any) => {
    try {
      const serviceAreaComponent = story?.content?.body?.find(
        (item: any) => item.component === "service-area-fp-large",
      );
      return serviceAreaComponent?.type || "";
    } catch (error) {
      console.warn("Error extracting type:", error);
      return "";
    }
  };

  const extractAddressText = (story: any) => {
    try {
      const locationDetails = story?.content?.body?.find((item: any) => item.component === "location-details");
      if (!locationDetails?.address) return "";
      const addressSection = locationDetails.address.find((item: any) => item.component === "location_address_partial");
      if (!addressSection?.list || !Array.isArray(addressSection.list)) return "";
      const addressText = addressSection.list[0]?.text || "";
      return addressText;
    } catch (error) {
      console.warn("Error extracting address text:", error);
      return "";
    }
  };

  const extractLatLng = (story: any) => {
    try {
      const serviceAreaComponent = story?.content?.body?.find(
        (item: any) => item.component === "service-area-fp-large",
      );

      if (!serviceAreaComponent?.locations || !Array.isArray(serviceAreaComponent.locations)) {
        // Fallback to top-level if not found
        return {
          lat: Number(story?.content?.latitude) || 0,
          lng: Number(story?.content?.longitude) || 0,
        };
      }

      const firstLocation = serviceAreaComponent.locations[0];
      return {
        lat: Number(firstLocation?.lat) || 0,
        lng: Number(firstLocation?.lng) || 0,
      };
    } catch (error) {
      console.warn("Error extracting lat/lng:", error);
      return {
        lat: Number(story?.content?.latitude) || 0,
        lng: Number(story?.content?.longitude) || 0,
      };
    }
  };

  if (!Array.isArray(stories)) {
    console.warn("Stories is not an array:", stories);
    return [];
  }

  return stories
    .filter((story) => story?.content?.fid)
    .map((story) => {
      const postcodes = (() => {
        try {
          const postcodesStr = story?.content?.postcodes || "[]";
          const parsed = JSON.parse(postcodesStr);
          if (!Array.isArray(parsed)) return [];
          return parsed.map((item: any) => ({
            suburb: item?.suburb || "",
            postalCode: item?.postcode || "",
          }));
        } catch (error) {
          console.warn("Error parsing postcodes:", error);
          return [];
        }
      })();

      const contactInfo = extractContactInfo(story);
      const fullStateName = getFullStateName(story?.content?.state_label || "");
      const coordinates = extractLatLng(story);

      return {
        url: story?.path,
        id: story?.content?.fid || "",
        name: story?.name || "",
        fullAddress: {
          line1: story?.content?.address_line1 || "",
          line2: story?.content?.address_line2 || "",
          city: story?.content?.city || "",
          marketingCityName: story?.content?.marketing_city_name || "",
          country: country,
          state: fullStateName,
          postalCode: story?.content?.zipcode || "",
          email: contactInfo.email,
        },
        fullAddressString: extractAddressText(story),
        lat: coordinates.lat,
        lng: coordinates.lng,
        phoneNo: contactInfo.phoneNo,
        type: extractType(story),
        state: fullStateName,
        hours: extractBusinessHours(story),
        suburbsAndPostCodes: postcodes,
      };
    });
};

const useStoryblokRawFetchStories = async (token: string, contentRegion: string) => {
  let pages = 0;
  const stories: any[] = [];
  const defaultParams = {
    version: `${version}`,
    resolve_links: "url",
    starts_with: `${contentRegion}/${franchiseFolder}`,
    cv: Date.now(),
    per_page: 25,
    page: 1,
    filter_query: {
      component: {},
    },
  };

  try {
    const queryString = objectToQueryString({ ...defaultParams, token });
    const apiUrl = `https://api-ap.storyblok.com/v2/cdn/stories?${queryString}`;

    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    });

    // console.log("API URL:", apiUrl);
    // console.log("Response:", response);
    // console.log("Response:", response.headers.page, response.headers.per_page, response.headers.total);

    if (!response.ok) throw new Error(`API request failed: ${response.status} ${response.statusText}`);

    const pageInfo = await response.json();
    if (Array.isArray(pageInfo.stories)) stories.push(...pageInfo.stories);

    const total = Number(response.headers.get("total"));
    const perPage = Number(response.headers.get("per_page") || 25);
    console.log("Total:", total, "Per Page:", perPage);

    if (perPage && !pageInfo.headers?.["per-page"]) {
      pages = Math.ceil(total / perPage);
    }

    // Fetch additional pages if needed
    for (let page = 2; page <= pages; page += 1) {
      try {
        const pageQueryString = objectToQueryString({
          ...defaultParams,
          page,
          token,
        });

        const pageApiUrl = `https://api-ap.storyblok.com/v2/cdn/stories?${pageQueryString}`;

        const pageResponse = await fetch(pageApiUrl, {
          method: "GET",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        });

        if (!pageResponse.ok) {
          console.warn(`Failed to fetch page ${page}: ${pageResponse.status} ${pageResponse.statusText}`);
          continue;
        }

        const pageInfo2 = await pageResponse.json();

        if (pageInfo2 && Array.isArray(pageInfo2.stories)) {
          stories.push(...pageInfo2.stories);
        }
      } catch (error) {
        console.warn(`Error fetching page ${page}:`, error);
      }
    }

    const transformed = transformStoriesToLocations(stories);
    return transformed;
  } catch (error) {
    console.error("Error in useStoryblokRawFetchStories:", error);
  }
};
