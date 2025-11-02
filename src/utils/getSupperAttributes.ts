export default function getSupperAttributes(
  // supperAttributes: { [key: string]: string },
  attributeNames: { [key: string]: string },
  attributeVariantMap: { [key: string]: { [key: string]: string } }
) {
  const supperAttribute: { [category: string]: { [key: string]: string } } = {};

  // Loop through attributeVariantMap to populate supperAttribute
  for (const [key, attributes] of Object.entries(attributeVariantMap)) {
    for (const [attributeKey, attributeValue] of Object.entries(attributes)) {
      // Use the label from attributeNames or fallback to the original key
      const category = attributeNames[attributeKey] || attributeKey;

      // Ensure the category exists in supperAttribute
      if (!supperAttribute[category]) {
        supperAttribute[category] = {};
      }

      // Add the key-value pair to the appropriate category
      supperAttribute[category][key] = attributeValue;
    }
  }

  // console.log("Generated supperAttribute:", supperAttribute);
  return supperAttribute;
}
