export function getURLSlug(name: string, nodes: any): string {
  // recursively retrieve url slug

  if (Array.isArray(nodes)) {
    for (let node of nodes) {
      const result = getURLSlug(name, node);
      if (result !== "404") {
        // If we found a match in children
        return result;
      }
    }
  }

  // Check current node
  if (nodes.name && nodes.name === name && nodes.categoryKey) {
    return nodes.categoryKey;
  }

  // Check children
  if (nodes.children && nodes.children.length > 0) {
    for (let node of nodes.children) {
      const result = getURLSlug(name, node);
      if (result !== "404") {
        // If we found a match in children
        return result;
      }
    }
  }

  return "404";
}

export function generateSlug(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-") // Replace non-alphanumeric characters with hyphens
    .replace(/^-+|-+$/g, ""); // Remove leading or trailing hyphens
}

export function findAttributeWithSlug(data: any, id: number, nodes: any[]) {
  const attribute = data?.data[0]?.attributes?.categoryTreeFilter?.find((item: any) => item.nodeId === id);

  // todo sid function to get slug value from API

  if (attribute) {
    // Recursive function to add slugs to children and their nested children
    const addSlugsToChildren = (children: any[] = []): any[] => {
      return children.map((child: any) => ({
        ...child,
        slug: getURLSlug(child.name, nodes), // Add a slug field to each child
        children: addSlugsToChildren(child.children), // Process nested children recursively
      }));
    };

    return {
      ...attribute,
      children: addSlugsToChildren(attribute.children) || [], // Default to an empty array if no children
    };
  }

  return null; // Return null if the attribute is not found
}
