// Object of address key and key value we want to get
const ADDRESS_COMPONENTS = {
  subpremise: "short_name",
  street_number: "short_name",
  route: "long_name",
  locality: "long_name",
  administrative_area_level_1: "short_name",
  administrative_area_level_2: "long_name",
  country: "long_name",
  postal_code: "short_name",
};

/**
 * Format result from Geo google APIs
 * @param {place} Object - object which holds address_components Array
 * @returns {formattedData} Object - new object with key value inside address_components matching ADDRESS_COMPONENTS
 */
export const formatResult = (place: google.maps.places.PlaceResult) => {
  const formattedData = {
    latitude: 0,
    longitude: 0,
    formatted_address: "",
    subpremise: "",
    street_number: "",
    route: "",
    locality: "",
    administrative_area_level_1: "",
    administrative_area_level_2: "",
    country: "",
    postal_code: "",
  };

  if (place?.address_components && place?.address_components?.length > 0) {
    for (let i = 0; i < place?.address_components?.length; i += 1) {
      const addressType = place?.address_components[i]?.types[0];
      if (
        Object.hasOwn(ADDRESS_COMPONENTS, addressType) &&
        ADDRESS_COMPONENTS[addressType as keyof typeof ADDRESS_COMPONENTS]
      ) {
        const value = place?.address_components?.[i][ADDRESS_COMPONENTS[addressType]];
        formattedData[addressType] = value;
      }
    }
    if (place?.geometry?.location?.lat()) formattedData.latitude = place?.geometry?.location?.lat();
    if (place?.geometry?.location?.lng()) formattedData.longitude = place?.geometry?.location?.lng();

    if (place?.formatted_address) formattedData.formatted_address = place.formatted_address;

    return formattedData;
  }
};

/**
 * Get distance from selected lat, lng to center lat, lng
 * @param {lat1} Number - latitude number of selected position
 * @param {lng1} Number - longitude number of selected position
 * @param {lat2} Number - latitude number of position we want to calculate to
 * @param {lng2} Number - longitude number of position we want to calculate to
 * @returns {distance} Number - distance in meter
 */
export const getDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
  const earthRadius = 6378137; // Earth’s mean radius in meter
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = earthRadius * c;
  return d; // returns the distance in meter
};
