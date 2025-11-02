import type { APIRoute } from "astro";
import { isKeyNotEmpty } from "~/utils/objects/isKeyNotEmpty";
import fs from "fs";
import path from "path";
import { checkDiacriticsMatch } from "~/utils/string/checkDiacriticsMatch";

const contentRegion = import.meta.env.CONTENT_REGION ? import.meta.env.CONTENT_REGION.toUpperCase() : "";
const distanceMatrixKey = import.meta.env.PUBLIC_GOOGLE_MAP_API_KEY || "";

let MAX_RADIUS = 50; // in km

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return distance.toFixed(1);
}

function deg2rad(deg: number) {
  return deg * (Math.PI / 180);
}

// Function to sanitize data for JSON serialization
const sanitizeData = (obj: any): any => {
  if (typeof obj !== "object" || obj === null) {
    // Handle primitive values
    if (typeof obj === "string") {
      return obj
        .replace(/</g, "\\u003c")
        .replace(/>/g, "\\u003e")
        .replace(/&/g, "\\u0026")
        .replace(/'/g, "\\u0027")
        .replace(/"/g, "\\u0022");
    }
    return obj;
  }

  // Handle arrays
  if (Array.isArray(obj)) {
    return obj.map((item) => sanitizeData(item));
  }

  // Handle objects
  const sanitized: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    // Sanitize both keys and values
    const sanitizedKey = typeof key === "string" ? key.replace(/[<>'"&]/g, "") : key;
    sanitized[sanitizedKey] = sanitizeData(value);
  }
  return sanitized;
};

// Request a quote datalayer object
const requestQuoteDatalayerObj = {
  event: "request_quote_item_form_submit",
  store_id: "",
  store_name: "",
  franchise_id: "",
  franchise_name: "",
  ecommerce: {
    currency: "",
    value: "",
    items: [
      {
        item_name: "",
        item_id: "",
        price: "",
        item_brand: "",
        item_category: "",
        item_category2: "",
        item_category3: "",
        item_rating: "",
        item_review_count: "",
        quantity: 1,
      },
    ],
  },
};

// Function to update nested objects
const updateNestedObject = (
  formFieldsData: Record<string, any>,
  templateObject: Record<string, any>,
): Record<string, any> => {
  const result = { ...templateObject }; // Clone the template

  // Update matching keys at any level in the nested object
  const updateMatchingKeys = (obj: any) => {
    Object.keys(obj).forEach((key) => {
      if (typeof obj[key] === "object" && obj[key] !== null) {
        // Recurse into nested objects
        updateMatchingKeys(obj[key]);
      } else if (formFieldsData[key] !== undefined) {
        // Update if key exists in formFieldsData
        obj[key] = formFieldsData[key];
      }
    });
  };

  updateMatchingKeys(result);
  return result;
};

// Function to generate datalayer script
const generateDatalayer = (obj: any, skipSanitize: boolean = false) => {
  // Create a safe JSON string
  let safeJsonString = null;

  if (skipSanitize) {
    safeJsonString = JSON.stringify(obj);
  } else {
    safeJsonString = JSON.stringify(obj)
      .replace(/</g, "\\u003c")
      .replace(/>/g, "\\u003e")
      .replace(/&/g, "\\u0026")
      .replace(/'/g, "\\u0027")
      .replace(/"/g, "\\u0022");
  }

  return `
    <script>
      (function() {
        console.log('hello webhook')
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push(JSON.parse('${safeJsonString}'));
      })();
    </script>
  `;
};

// Handle GET requests
export const GET: APIRoute = async ({ request }) => {
  return new Response(null, {
    status: 302,
    headers: {
      Location: `https://test.poolwerx.com.au/thank-you-for-submitting`,
    },
  });
};

/**
 * Creates a directory if it does not exist.
 * @param {string} dirPath - The path of the directory to be ensured.
 */
function ensureDirectoryExists(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`Directory created: ${dirPath}`);
  } else {
    console.log(`Directory already exists: ${dirPath}`);
  }
}

const findRoutedFranchise = (franchises: any[], sanitizedBody: string): any => {
  const foundFranchise = franchises.find((franchise) => {
    if (franchise?.suburbsAndPostCodes?.length && franchise?.fullAddress?.email) {
      return franchise?.suburbsAndPostCodes.find((suburbAndPostCode) => {
        const postCode = sanitizedBody?.postCode || "";
        const suburb = sanitizedBody?.suburb || "";

        const isSuburbMatch = checkDiacriticsMatch(suburbAndPostCode?.suburb, suburb);

        if (sanitizedBody?.region && sanitizedBody.region.toLowerCase() === "us") {
          return suburbAndPostCode?.postalCode == postCode;
        } else {
          return suburbAndPostCode?.postalCode == postCode && isSuburbMatch;
        }
      });
    }
  });

  return foundFranchise;
};

async function updateJotformSubmission(params: { formID: string; submission_id: string; gmapsaddress: string }) {
  const myDir = path.join(process.cwd(), "public");
  ensureDirectoryExists(myDir);
  const logFilePath = path.resolve(process.cwd(), "public", "jotformlog.log");
  const log = (data: any) => {
    const logEntry = `[${new Date().toISOString()}] ${JSON.stringify(data)}\n`;
    fs.appendFileSync(logFilePath, logEntry, { encoding: "utf8" });
  };
  try {
    const formID = params?.formID || "";
    const submissionID = params?.submission_id || "";
    const APIKEY = "c3677945c39cbd9a0746a9d676949ea0";
    const teamID = "243606628633056";

    const formAddress: Record<string, string> = {
      addressLine1: "",
      addressLine2: "",
      suburb: "",
      country: "",
      state: "",
      postCode: "",
      region: "",
      franchiseEmail: "Not Routed",
      franchiseId: "",
      PWXTradingName: "",
      lat: "",
      lng: "",
    };

    const sanitizedGmapsResponse = params?.gmapsaddress?.split("\n") || [];
    sanitizedGmapsResponse?.forEach((stname) => {
      if (stname.includes("House number:")) {
        const suburbVal = stname.split(":")[1];
        formAddress.addressLine1 = suburbVal.trim();
      } else if (stname.includes("Street name:")) {
        const suburbVal = stname.split(":")[1];
        formAddress.addressLine2 = suburbVal.trim();
      } else if (stname.includes("Suburb:") || stname.includes("City:")) {
        const suburbVal = stname.split(":")[1];
        formAddress.suburb = suburbVal.trim();
      } else if (stname.includes("State:")) {
        const suburbVal = stname.split(":")[1];
        formAddress.state = suburbVal.trim();
      } else if (stname.includes("Postal code:")) {
        const pCode = stname.split(":")[1];
        formAddress.postCode = pCode.trim();
      } else if (stname.includes("Region:")) {
        const suburbVal = stname.split(":")[1];
        formAddress.region = suburbVal.trim();
      } else if (stname.includes("Lat:")) {
        const suburbVal = stname.split(":")[1];
        formAddress.lat = suburbVal.trim();
      } else if (stname.includes("Lng:")) {
        const suburbVal = stname.split(":")[1];
        formAddress.lng = suburbVal.trim();
      }
    });

    const keyToFind: string[] = [
      "addressLine1",
      "addressLine2",
      "suburb",
      "postCode",
      "state",
      "country",
      "franchiseId",
      "franchiseEmail",
      "PWXTradingName",
    ];
    const keyValuePair: Record<string, string> = keyToFind.reduce(
      (acc, key) => {
        acc[key] = "";
        return acc;
      },
      {} as Record<string, string>,
    );

    // get questions from jotform API to update based on ID
    const getQuestions = new Promise((resolve, reject) => {
      fetch(`https://poolwerx.jotform.com/API/form/${formID}/questions?apiKey=${APIKEY}`, {
        method: "GET",
        headers: {
          "jf-team-id": teamID,
          APIKEY: APIKEY,
        },
      })
        .then((response) => {
          resolve(response.json());
        })
        .catch((error) => {
          reject(error);
        });
    });

    // get franchises to find the routed franchise and update the submission
    // todo Elastic beanstalk not using the latest API key, so this is a temporary fix
    const getFranchises = new Promise((resolve, reject) => {
      fetch(`https://ftmaeik9l6.execute-api.ap-southeast-2.amazonaws.com/default/GetFranchises?country=AU`, {
        method: "GET",
        headers: {
          "x-api-key": `hnEN5o2bE63nSzZFCtWId7gDT7nWaxtz8alnZ3OB`,
        },
      })
        .then((response) => {
          resolve(response.json());
        })
        .catch((error) => {
          reject(error);
        });
    });

    const [questionsResponse, franchisesResponse] = await Promise.all([getQuestions, getFranchises]);

    if (franchisesResponse && franchisesResponse.franchises) {
      const foundFranchise = findRoutedFranchise(franchisesResponse.franchises, formAddress);
      if (foundFranchise?.fullAddress?.email) {
        formAddress.franchiseEmail = foundFranchise.fullAddress.email;
        formAddress.franchiseId = foundFranchise.id;
        formAddress.PWXTradingName = foundFranchise.name;
        log({
          status: "foundFranchise",
          params,
          foundFranchise,
        });
        // routedFranchise = foundFranchise;
      } else if (
        formAddress?.region &&
        formAddress.region.toLowerCase() === "nz" &&
        formAddress.lat &&
        formAddress.lng
      ) {
        // map franchises based on user coordinates and fp to find distance and filter by max distance
        let filteredLocations = (franchisesResponse?.franchises || [])
          .filter((loc: { lat: string; lng: string; distance?: string }) => {
            const distance = calculateDistance(
              parseFloat(formAddress.lat),
              parseFloat(formAddress.lng),
              parseFloat(loc.lat),
              parseFloat(loc.lng),
            );
            loc.distance = distance;
            return parseFloat(distance) <= MAX_RADIUS;
          })
          .sort((a, b) => {
            return a.distance - b.distance;
          })
          .splice(0, 10); // Get the closest top 5 locations
        if (filteredLocations.length > 0) {
          // generate URL https://maps.googleapis.com/maps/api/distancematrix/json?origins=37.7749,-122.4194&destinations=37.7897,-122.4224|37.7694,-122.4504|37.7749,-122.4194&key=YOUR_API_KEY
          const distanceMatrixURL = `https://maps.googleapis.com/maps/api/distancematrix/json?key=${distanceMatrixKey}&origins=${formAddress.lat},${formAddress.lng}&destinations=${filteredLocations.map((loc) => `${loc.lat},${loc.lng}`).join("|")}`;

          const fetchDistanceMatrix = await fetch(distanceMatrixURL);
          const distanceMatrixResponse = await fetchDistanceMatrix.json();

          if (distanceMatrixResponse && distanceMatrixResponse.rows) {
            // find the closest location based on distance
            let closestLocation = null;
            let minDistance = Infinity;

            distanceMatrixResponse.rows.forEach((row, index) => {
              if (row.elements && row.elements[0] && row.elements[0].distance) {
                const distanceValue = parseFloat(row.elements[0].distance.value);
                if (distanceValue < minDistance && distanceValue <= MAX_RADIUS * 1000) {
                  minDistance = distanceValue;
                  closestLocation = filteredLocations[index];
                }
              }
            });

            if (closestLocation) {
              formAddress.franchiseEmail = closestLocation.fullAddress.email;
              formAddress.franchiseId = closestLocation.id;
              formAddress.PWXTradingName = closestLocation.name;
              log({
                status: "foundClosestFranchise",
                params,
                closestLocation,
              });
            } else {
              log({
                status: "noClosestFranchiseFound",
                params,
                message: "No closest franchise found based on distance matrix response.",
              });
            }
          } else {
            log({
              status: "error",
              params,
              message: "Invalid distance matrix response.",
              response: distanceMatrixResponse,
            });
          }
        }
      }
    }

    if (questionsResponse && questionsResponse.responseCode === 200) {
      for (let formItem in questionsResponse.content) {
        const nameID = questionsResponse.content[formItem].name;
        if (keyToFind.includes(nameID)) {
          keyValuePair[nameID] = formItem;
        }
      }
      const submissionData = new URLSearchParams();

      // map key to value for update e.g submission[20] = "Address 1"
      keyToFind.forEach((key) => {
        const jotformKey = keyValuePair[key];
        if (jotformKey && formAddress[key]) {
          submissionData.append(`submission[${jotformKey}]`, formAddress[key]);
        }
      });

      // submit appropriate data to jotform.
      const submission = await fetch(`https://poolwerx.jotform.com/API/submission/${submissionID}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "jf-team-id": teamID,
          APIKEY: APIKEY,
        },
        body: submissionData.toString(),
      });

      const submissionResponse = await submission.json();

      if (submissionResponse && submissionResponse.responseCode === 200) {
        log({
          status: "success",
          params,
          submissionData: submissionData.toString(),
          response: submissionResponse,
        });
        return true;
      } else {
        log({
          status: "error",
          params,
          submissionData: submissionData.toString(),
          response: submissionResponse,
        });
      }
    }
    // Log if questionsResponse is not 200
    log({
      status: "error",
      params,
      message: "questionsResponse not 200",
      questionsResponse,
    });
    return false;
  } catch (e) {
    log({
      status: "exception",
      params,
      error: e instanceof Error ? e.message : e,
    });
    console.log("Error in submitting to jotform");
    return false;
  }
}

// Handle POST requests (for JotForm webhook).
export const POST: APIRoute = async ({ request }) => {
  // Get the form data from the multipart request
  const formData = await request.formData();

  const url = new URL(request.url);

  const params = Object.fromEntries(url.searchParams.entries());

  let redirectPath = "thank-you-for-submitting";

  if (params?.redirect_url) {
    redirectPath = new URL(params.redirect_url).pathname;
    if (redirectPath.startsWith("/")) {
      redirectPath = redirectPath.slice(1); // Remove leading slash
    }
  }

  if (!formData) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: `https://test.poolwerx.com.au/`,
      },
    });
  }

  const formObj: Record<string, string> = {};

  formData.forEach((value: string, key: string) => {
    formObj[key] = value;
  });

  if (formObj?.submission_id && formObj?.formID && formObj?.gmapsaddress) {
    await updateJotformSubmission(formObj);
  }

  // if (!updateToJotform) {
  //   return new Response(null, {
  //     status: 301,
  //     headers: {
  //       Location: `https://test.poolwerx.com.au`,
  //     },
  //   });
  // }

  const urlParams = new URLSearchParams(formData);

  return new Response(null, {
    status: 302,
    headers: {
      Location: `https://test.poolwerx.com.au/${redirectPath}?${urlParams.toString()}`,
    },
  });

  console.log(formObj);

  // Get the rawRequest field which contains the JSON string
  const rawRequest = formData.get("rawRequest");

  if (!rawRequest) {
    throw new Error("No rawRequest field found in form data");
  }

  // Parse the rawRequest JSON string
  const parsedData = JSON.parse(rawRequest.toString());

  // Extract metadata fields (non-q fields)
  // const metaData = Object.entries(parsedData)
  //   .filter(([key]) => !key.startsWith("q"))
  //   .reduce(
  //     (acc, [key, value]) => {
  //       const cleanKey = key.replace(/[^a-zA-Z0-9]/g, "_").toLowerCase();
  //       acc[cleanKey] = value;
  //       return acc;
  //     },
  //     {} as Record<string, any>,
  //   );

  // Extract form fields (q fields)
  const formFieldsData = Object.entries(parsedData)
    .filter(([key]) => key.startsWith("q"))
    .reduce(
      (acc, [key, value]) => {
        // Remove 'q', number, and first underscore (e.g., 'q3_firstName' becomes 'firstName')
        const cleanKey = key
          .replace(/^q\d+_/, "") // Remove qN_ prefix
          .replace(/[^a-zA-Z0-9]/g, "_") // Replace special chars with underscore
          .toLowerCase(); // Convert to lowercase

        acc[cleanKey] = value;
        return acc;
      },
      {} as Record<string, any>,
    );

  let datalayerScript = null;

  // Map the data if event name exists
  if (isKeyNotEmpty(formFieldsData, "event")) {
    const eventName = formFieldsData.event;

    if (eventName === "request_quote_item_form_submit") {
      // Update the template object with form data
      const updatedObject = updateNestedObject(formFieldsData, requestQuoteDatalayerObj);

      datalayerScript = generateDatalayer(updatedObject, true);
    }
  }
  console.log("datalayerScript", datalayerScript);

  // Return success response with dataLayer script
  return new Response(datalayerScript, {
    status: 200,
    headers: {
      "Content-Type": "text/html",
    },
  });
};
