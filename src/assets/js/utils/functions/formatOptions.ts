export type SortOption = {
  value: string;
  label: string;
};

export function formatSortOptions(apiResponse: any): SortOption[] {
  const sortOptions = apiResponse.sortParamNames.map((name: string) => ({
    value: name,
    label: apiResponse.sortParamLocalizedNames[name],
  }));
  return sortOptions;
}

export function formatConcreateIdsOptions(apiResponse: any): SortOption[] {
  const concreteIdsOptions = apiResponse.map((concrete: any) => ({
    value: concrete,
    label: concrete,
  }));
  return concreteIdsOptions;
}
