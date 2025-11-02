// RUN zip -r get-jotforms-webhook.zip . to create zip for lambda

import AWS from "aws-sdk";
import { parseString } from "fast-csv";
import Busboy from "busboy";

import {
  clientMailerManager,
  franchiseMailerManager,
  notFoundFranchiseManager,
  notFoundFranchiseClientManager,
} from "./mailer.mjs";

const s3 = new AWS.S3();

const MAX_RADIUS = 50; // in km
const distanceMatrixKey = "AIzaSyC4OY6hbJddk69ttyJnLtMH_ZVGqWj4Nfs"

const parseMultipartFormData = (event) => {
  return new Promise((resolve, reject) => {
    const busboy = Busboy({ headers: event.headers });
    const fields = {};

    busboy.on("field", (fieldname, value) => {
      fields[fieldname] = value;
    });

    busboy.on("finish", () => {
      resolve(fields);
    });

    busboy.on("error", (error) => {
      reject(error);
    });

    busboy.end(Buffer.from(event.body, "binary"));
  });
};

// Gets rid of the jotforms fields naming such as q12_state and returns a proper object with "state" instead
const sanitizeBody = (body) => {
  return Object.keys(body).reduce((result, key) => {
    const match = key.match(/^q\d+_(.+)$/);
    if (match) {
      const readableName = match[1];
      result[readableName] = body[key];
    }
    return result;
  }, {});
};

export const handler = async (event) => {
  try {
    const body = await parseMultipartFormData(event);
    const rawBody = JSON.parse(body.rawRequest);
    console.log("rawBody ===>", rawBody);

    let sanitizedBody = sanitizeBody({
      ...rawBody,
      q1_optionalUpload: rawBody?.optionalUpload || rawBody?.uploadAssetFile,
    });

    const formAddress = {
      addressLine1: sanitizedBody?.addressLine1 || "",
      addressLine2: sanitizedBody?.addressLine2 || "",
      suburb: sanitizedBody?.suburb || "",
      country: sanitizedBody?.country || "",
      state: sanitizedBody?.state || "",
      postCode: sanitizedBody?.postCode || "",
      region: sanitizedBody?.region || "",
      lat: sanitizedBody?.lat || "",
      lng: sanitizedBody?.lng || "",
    };

    if (
      !sanitizedBody.fullName &&
      (sanitizedBody.firstName || sanitizedBody.lastName)
    ) {
      sanitizedBody.fullName = `${sanitizedBody.firstName} ${sanitizedBody.lastName}`;
    }

    if (sanitizedBody.promotionname) {
      sanitizedBody.promotionName = sanitizedBody.promotionname;
    }

    const sanitizedGmapsResponse =
      sanitizedBody?.gMapsAddress?.split("\r\n") || [];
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
      } else if (stname.includes("Country:")) {
        const suburbVal = stname.split(":")[1];
        formAddress.country = suburbVal.trim();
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

    sanitizedBody = {
      ...sanitizedBody,
      ...formAddress,
      // isProdEnv: "NO", // To remove on Production
    };

    console.log("Formatted Location Data ===>", sanitizedBody);

    if (!formAddress.postCode) {
      try {
        await notFoundFranchiseManager(sanitizedBody, {});
      } catch (error) {
        console.log("postcode or suburb not found error to fp ===>", error);
      }

      try {
        await notFoundFranchiseClientManager(sanitizedBody, {});
      } catch (error) {
        console.log("postcode or suburb not found error to client ===>", error);
      }
      return {
        statusCode: 200,
      };
    }

    const bucketName = "pwx-franchise-data";
    const key = "processed/franchise-data.csv";

    const s3Response = await s3
      .getObject({ Bucket: bucketName, Key: key })
      .promise();

    const franchises = await parseCsvContent(s3Response.Body);

    const countryForm = sanitizedBody?.hiddenFormName;

    const mappedFranchises = franchises
      ?.filter((franchise) => {
        switch (countryForm) {
          case "Promotions_AU":
          case "HeatingPromotions_AU":
          case "ContactUsModal_AU":
          case "ContactUsInPage_AU":
          case "RequestAQuote_AU":
          case "ServiceEnquiry_AU":
          case "WellnessPromotions_AU":
          case "HealthyPoolPlanRequest_AU":
            return franchise["Country"]?.trim() === "Australia";
          case "Promotions_NZ":
          case "HeatingPromotions_NZ":
          case "ContactUsModal_NZ":
          case "ContactUsInPage_NZ":
          case "RequestAQuoteModal_NZ":
          case "ServiceEnquiryModal_NZ":
          case "HealthyPoolPlanRequest_NZ":
            return franchise["Country"]?.trim() === "New Zealand";
          case "Promotions_US":
          case "HeatingPromotions_US":
          case "ContactUsModal_US":
          case "ContactUsInPage_US":
          case "RequestAQuoteModal_US":
          case "ServiceEnquiryModal_US":
            return franchise["Country"]?.trim() === "USA";
          default:
            return true;
        }
      })
      .map((franchise) => {
        const tradingName = franchise["PWX Trading Name"]?.trim() || null;
        const marketingAreaName =
          franchise["Marketing Area Name"]?.trim() || null;
        const website = franchise["Website"]?.trim() || null;
        const state = franchise["State / Province"]?.trim() || null;
        const abbreviatedState = {
          "New South Wales": "nsw",
          Victoria: "vic",
          Queensland: "qld",
          "South Australia": "sa",
          "Western Australia": "wa",
          Tasmania: "tas",
          "Australian Capital Territory": "act",
          "Northern Territory": "nt",
        }[state];
        const formatedFranchiseName = formatFranchiseName(
          tradingName || marketingAreaName
        );
        const websiteURL =
          website?.split("https://www.poolwerx.com.au/")[1] ||
          `locations/${abbreviatedState || state}/${formatedFranchiseName}`;

        return {
          websiteURL,
          franchiseId: franchise["Franchise ID"]?.trim() || null,
          tradingName: franchise["PWX Trading Name"]?.trim() || null,
          marketingAreaName: franchise["Marketing Area Name"]?.trim() || null,
          lifecycleStage: franchise["Lifecycle Stage"]?.trim() || null,
          tierType: franchise["Tier (Store) Type"]?.trim() || null,
          address: {
            line1:
              franchise["Business / Retail Location Address"]?.trim() || null,
            line2:
              franchise[
                "Business / Retail Location Address (line 2)"
              ]?.trim() || null,
            city: franchise["City"]?.trim() || null,
            country: franchise["Country"]?.trim() || null,
            state: franchise["State / Province"]?.trim() || null,
            postalCode: franchise["Zip / Postal Code"]?.trim() || null,
          },
          contact: {
            phone: franchise["PWX Phone"]?.trim() || null,
            mobile: franchise["PWX Mobile"]?.trim() || null,
            email: franchise["PWX Email"]?.trim() || null,
          },
          website: franchise["Website"]?.trim() || null,
          socialLinks: {
            facebook: franchise["Facebook link"]?.trim() || null,
            youtube: franchise["Youtube link"]?.trim() || null,
            googleReview: franchise["Google review link"]?.trim() || null,
          },
          googlePlaceId: franchise["Google place ID"]?.trim() || null,
          location: {
            latitude: parseFloat(franchise["Latitude"]) || null,
            longitude: parseFloat(franchise["Longitude"]) || null,
          },
          hours: {
            monday: {
              open: franchise["Summer Monday Open"]?.trim() || null,
              close: franchise["Summer Monday Close"]?.trim() || null,
            },
            tuesday: {
              open: franchise["Summer Tuesday Open"]?.trim() || null,
              close: franchise["Summer Tuesday Close"]?.trim() || null,
            },
            wednesday: {
              open: franchise["Summer Wednesday Open"]?.trim() || null,
              close: franchise["Summer Wednesday Close"]?.trim() || null,
            },
            thursday: {
              open: franchise["Summer Thursday Open"]?.trim() || null,
              close: franchise["Summer Thursday Close"]?.trim() || null,
            },
            friday: {
              open: franchise["Summer Friday Open"]?.trim() || null,
              close: franchise["Summer Friday Close"]?.trim() || null,
            },
            saturday: {
              open: franchise["Summer Saturday Open"]?.trim() || null,
              close: franchise["Summer Saturday Close"]?.trim() || null,
            },
            sunday: {
              open: franchise["Summer Sunday Open"]?.trim() || null,
              close: franchise["Summer Sunday Close"]?.trim() || null,
            },
          },
          additionalInfo: {
            suburb: franchise["Suburb"]?.trim() || null,
            postalCode: franchise["PostCode"]?.trim() || null,
          },
          suburbsAndPostCodes: franchise["Suburb"]
            ?.trim()
            ?.split(",")
            ?.map((suburb, i) => {
              return {
                suburb: suburb,
                postalCode: franchise["PostCode"]?.trim()?.split(",")[i],
              };
            }),
        };
      });
    

    const foundFranchise = mappedFranchises.find((franchise) => {
      if (franchise?.suburbsAndPostCodes?.length && franchise?.contact?.email) {
        return franchise?.suburbsAndPostCodes.find((suburbAndPostCode) => {
          const postCode = sanitizedBody?.postCode || "";
          const suburb = sanitizedBody?.suburb || "";

          // PWXM - 1808 Please note, we have unique ZIP / Postal codes in america - unlike Australia, so can match by postal code only, not have to match both POSTCODE and SUBURB
          if (sanitizedBody?.region && sanitizedBody.region.toLowerCase() === "us") {
            return (
              suburbAndPostCode?.postalCode == postCode
            );
          } else {
            return (
              suburbAndPostCode?.postalCode == postCode &&
              suburbAndPostCode?.suburb?.toLowerCase() ===
              suburb.toLowerCase()
            );
          }
        });
      }
    });

    console.log("Found Franchise => ",foundFranchise);

    if (!foundFranchise?.contact?.email) {

      if(formAddress?.region &&
        formAddress.region.toLowerCase() === "nz" &&
        formAddress.lat &&
        formAddress.lng) {
        
        let filteredLocations = (mappedFranchises || [])
        .filter((loc) => {
          const distance = calculateDistance(
            parseFloat(formAddress.lat),
            parseFloat(formAddress.lng),
            parseFloat(loc.location.latitude),
            parseFloat(loc.location.longitude),
          );
          loc.distance = distance;
          return parseFloat(distance) <= MAX_RADIUS;
        })
        .sort((a, b) => {
          return a.distance - b.distance;
        })
        .splice(0, 10); // Get the closest top 10 locations


        if (filteredLocations.length > 0) {
          const distanceMatrixURL = `https://maps.googleapis.com/maps/api/distancematrix/json?key=${distanceMatrixKey}&origins=${formAddress.lat},${formAddress.lng}&destinations=${filteredLocations.map((loc) => `${loc.location.latitude},${loc.location.longitude}`).join("|")}`;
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
              try {
                await clientMailerManager(sanitizedBody, closestLocation);
              } catch (error) {
                console.log("error trying to send email to client ===>", error);
              }
          
              try {
                await franchiseMailerManager(sanitizedBody, closestLocation);
              } catch (error) {
                console.log("error trying to send email to fp ===>", error);
              }
          
              return {
                statusCode: 200,
              };
            }
          }
        }
      }

      try {
        await notFoundFranchiseClientManager(sanitizedBody, foundFranchise);
      } catch (error) {
        console.log("not found email error to client ===>", error);
      }

      try {
        await notFoundFranchiseManager(sanitizedBody, foundFranchise);
      } catch (error) {
        console.log("not found email error to fp ===>", error);
      }

      return {
        statusCode: 200,
      };
    }

    try {
      await clientMailerManager(sanitizedBody, foundFranchise);
    } catch (error) {
      console.log("error trying to send email to client ===>", error);
    }

    try {
      await franchiseMailerManager(sanitizedBody, foundFranchise);
    } catch (error) {
      console.log("error trying to send email to fp ===>", error);
    }

    return {
      statusCode: 200,
    };
  } catch (error) {
    console.error("Error on webhook:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Error on webhook",
        details: error.message,
      }),
    };
  }
};

const parseCsvContent = async (csvString) => {
  return new Promise((resolve, reject) => {
    const stringCsv = [];
    parseString(csvString, { headers: true, skipEmptyLines: true, trim: true })
      .on("error", (error) => reject(error))
      .on("data", (row) => stringCsv.push(row))
      .on("end", () => resolve(stringCsv));
  });
};

const formatFranchiseName = (input) => {
  return input.toLowerCase().replace(/\s+/g, "-");
};

function calculateDistance(lat1, lon1, lat2, lon2) {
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

function deg2rad(deg) {
  return deg * (Math.PI / 180);
}