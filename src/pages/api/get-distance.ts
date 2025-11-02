// This endpoint is being called via API to prevent displaying the KEY on frontend call.
export async function GET({ url }: { url: URL }) {
  const contentRegion = import.meta.env.PUBLIC_CONTENT_REGION;

  function deg2rad(deg: number) {
    return deg * (Math.PI / 180);
  }

  function kmToMiles(km: any) {
    return isNaN(km) || km == null ? 0 : +(km * 0.621371).toFixed(1);
  }

  function calculateDistanceBasedOnRegion(lat1: number, lon1: number, lat2: number, lon2: number) {
    const R = 6371;
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    if (contentRegion?.toLowerCase() === "us") {
      return kmToMiles(distance) + " miles";
    } else {
      return distance.toFixed(1) + " km";
    }
  }

  const userLat = url.searchParams.get("userLat");
  const userLon = url.searchParams.get("userLon");
  const destLat = url.searchParams.get("destLat");
  const destLon = url.searchParams.get("destLon");

  if (!userLat || !userLon || !destLat || !destLon) {
    return new Response(JSON.stringify({ error: "Missing required query parameters." }), { status: 400 });
  }

  const distanceText = calculateDistanceBasedOnRegion(
    parseFloat(userLat),
    parseFloat(userLon),
    parseFloat(destLat),
    parseFloat(destLon),
  );

  return new Response(
    JSON.stringify({
      distance: distanceText,
    }),
    { status: 200 },
  );

  // get driving distance from google api
  // const apiUrl = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${userLat},${userLon}&destinations=${destLat},${destLon}&mode=driving${contentRegion?.toLowerCase() === "us" ? "&units=imperial" : ""}&key=${apiKey}`;

  // try {
  //   const response = await fetch(apiUrl);
  //   const data = await response.json();

  //   if (data.status === "OK") {
  //     const element = data.rows[0].elements[0];
  //     if (element.status === "OK") {
  //       return new Response(
  //         JSON.stringify({
  //           distance: element.distance.text,
  //         }),
  //         { status: 200 },
  //       );
  //     } else {
  //       return new Response(JSON.stringify({ error: `Google API Error: ${element.status}` }), { status: 500 });
  //     }
  //   } else {
  //     return new Response(JSON.stringify({ error: `Google API Error: ${data.status}` }), { status: 500 });
  //   }
  // } catch (error) {
  //   return new Response(JSON.stringify({ error: "Server error." }), {
  //     status: 500,
  //   });
  // }
}
