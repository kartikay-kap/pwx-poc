export const transformObjectsWithNewKeys = (
  array,
  keysToSearch,
  newKeys,
  fallbackKey = "",
  componentKey = "",
  componentValue = "",
  textOptionKey = "",
  returnKey = "",
) => {
  if (!array) {
    return [];
  }
  const newArray = array.map((item) => {
    if (item === undefined || typeof item === "string") return;

    const transformedObject = {};

    // Find the object in the body array where the component key matches
    if (typeof item !== "string") {
      if (item[fallbackKey].body && Array.isArray(item[fallbackKey].body)) {
        const matchingObject = item[fallbackKey].body.find((bodyItem) => bodyItem[componentKey] === componentValue);
        if (matchingObject) {
          transformedObject[textOptionKey] = matchingObject[returnKey];
        }
      }
    }

    keysToSearch.forEach((key, index) => {
      // Check if the key exists in the main object
      if (item[key] !== undefined && item[key] !== null && item[key] !== "") {
        transformedObject[newKeys[index]] = item[key];
      } else if (
        item[fallbackKey] &&
        item[fallbackKey][key] !== undefined &&
        item[fallbackKey][key] !== null &&
        item[fallbackKey][key] !== ""
      ) {
        // Check if the key exists inside the fallback key
        transformedObject[newKeys[index]] = item[fallbackKey][key];
      }
    });

    return { ...item, ...transformedObject };
  });
  return newArray;
};
