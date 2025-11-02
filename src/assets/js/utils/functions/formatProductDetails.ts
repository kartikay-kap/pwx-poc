/**
 * This function formats [product details] the attributes by matching each attribute's human-readable name with its value.
 *
 * @param {Object} attributes
 * @param {Object} attributeNames
 * @returns {Objects}
 *
 */
export default function formatProductDetails(
  attributes: { [key: string]: string },
  attributeNames: { [key: string]: string },
) {
  const productSpecifications: { [key: string]: string } = {};
  const productWarranty: { [key: string]: string } = {};
  const productGuidesAndDownloads: { [key: string]: string } = {};
  const productOverview: { [key: string]: string } = {};

  for (let key in attributeNames) {
    if (attributeNames.hasOwnProperty(key) && attributes.hasOwnProperty(key)) {
      const attributeName = attributeNames[key];
      const attributeValue = attributes[key];

      if (key.startsWith("spec_")) {
        productSpecifications[attributeName] = attributeValue;
      }
      if (key.includes("warranty")) {
        productWarranty[attributeName] = attributeValue;
      }

      if (key.includes("guide") || key.includes("download")) {
        productGuidesAndDownloads[attributeName] = attributeValue;
      }

      if (key.includes("feature") || key.includes("benefit")) {
        productOverview[attributeName] = attributeValue;
      }
    }
  }
  return { productSpecifications, productWarranty, productGuidesAndDownloads, productOverview };
}
