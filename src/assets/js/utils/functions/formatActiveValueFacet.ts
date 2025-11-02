function getActiveValueFacet(valueFacets: any, parameterName: string) {
  const activeFacet = valueFacets.filter((facet: any) => {
    return (facet.name = parameterName);
  });
  return activeFacet.length > 0 ? activeFacet[0] : null;
}

function getActiveFacetDetails(activeFacet: any[], facetId: any) {
  const brands = activeFacet.filter((facet: any) => facet.nodeId === Number(facetId));
  return brands.length > 0 ? brands : null;
}

export { getActiveValueFacet, getActiveFacetDetails };
