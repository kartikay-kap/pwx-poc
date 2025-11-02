export interface Coordinates {
  latitude: number;
  longitude: number;
}

export type GoogleDistanceResponse =
  | {
      distance: string;
      duration: string;
    }
  | undefined;

const apiKey = import.meta.env.PUBLIC_GOOGLE_MAP_API_KEY;

/**
 * Fetch the user's current geolocation coordinates.
 * @returns Promise<Coordinates>
 * Example: {
 *  lat: "-33.9905567",
 *  lng: "150.8587346",
 * }
 */
export function getUserLocation(): Promise<Coordinates> {
  // enable this when set my poolwerx feature is implemented
  // try {
  //   const currentPool = localStorage?.getItem("currentPool");
  //   if (currentPool) {
  //     const parsedPoolLocation = JSON.parse(currentPool);
  //     return new Promise((resolve) =>
  //       resolve({
  //         latitude: parsedPoolLocation?.lat,
  //         longitude: parsedPoolLocation?.lng,
  //       }),
  //     );
  //   }
  // } catch (error) {}

  return new Promise((resolve, reject) => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => reject(error),
      );
    } else {
      reject("Geolocation is not supported on this browser.");
    }
  });
}

/**
 * Fetch distance and duration using Google Distance Matrix API.
 * @param userLocation - The user's current location.
 * @param destination - The destination coordinates.
 * @param apiKey - Google Maps API Key.
 * @returns Promise<string>
 */
export async function getDistanceFromGoogle(userLocation: Coordinates, destination: Coordinates): Promise<string> {
  const response = await fetch(
    `/api/get-distance?userLat=${userLocation?.latitude}&userLon=${userLocation?.longitude}&destLat=${destination.latitude}&destLon=${destination.longitude}`,
  );
  const data: { distance: string } = await response.json();
  return data?.distance;
}

export function getDistanceFranchise(selectedLocation: Coordinates) {
  return {
    distance: "",
    async fetchDistance() {
      try {
        const userLocation = await getUserLocation();
        const response = await getDistanceFromGoogle(userLocation, selectedLocation);
        if (response) {
          this.distance = `${response} away`;
        }
      } catch (error) {
        console.log(error?.message || error);
      }
    },
    async init() {
      this.fetchDistance();
    },
  };
}
