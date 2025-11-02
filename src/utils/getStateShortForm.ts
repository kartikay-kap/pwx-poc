export const stateToRegion = [
  { code: "ACT", name: "Australian Capital Territory", subdivision: null },
  { code: "NSW", name: "New South Wales", subdivision: null },
  { code: "NT", name: "Northern Territory", subdivision: null },
  { code: "QLD", name: "Queensland", subdivision: null },
  { code: "SA", name: "South Australia", subdivision: null },
  { code: "TAS", name: "Tasmania", subdivision: null },
  { code: "VIC", name: "Victoria", subdivision: null },
  { code: "WA", name: "Western Australia", subdivision: null },
  { code: "N", name: "North Island", subdivision: "Island" },
  { code: "S", name: "South Island", subdivision: "Island" },
  { code: "AUK", name: "Auckland", subdivision: "regional council" },
  { code: "BOP", name: "Bay of Plenty", subdivision: "regional council" },
  { code: "CAN", name: "Canterbury", subdivision: "regional council" },
  { code: "HKB", name: "Hawke's Bay", subdivision: "regional council" },
  { code: "MWT", name: "Manawatu-Wanganui", subdivision: "regional council" },
  { code: "NTL", name: "Northland", subdivision: "regional council" },
  { code: "OTA", name: "Otago", subdivision: "regional council" },
  { code: "STL", name: "Southland", subdivision: "regional council" },
  { code: "TKI", name: "Taranaki", subdivision: "regional council" },
  { code: "WKO", name: "Waikato", subdivision: "regional council" },
  { code: "WGN", name: "Wellington", subdivision: "regional council" },
  { code: "WTC", name: "West Coast", subdivision: "regional council" },
  { code: "CIT", name: "Chatham Islands Territory", subdivision: "special island authority" },
  { code: "GIS", name: "Gisborne District", subdivision: "unitary authority" },
  { code: "MBH", name: "Marlborough District", subdivision: "unitary authority" },
  { code: "NSN", name: "Nelson City", subdivision: "unitary authority" },
  { code: "TAS", name: "Tasman District", subdivision: "unitary authority" },
  { code: "DC", name: "District of Columbia", subdivision: "district" },
  { code: "AS", name: "American Samoa", subdivision: "outlying territory" },
  { code: "GU", name: "Guam", subdivision: "outlying territory" },
  { code: "MP", name: "Northern Mariana Islands", subdivision: "outlying territory" },
  { code: "PR", name: "Puerto Rico", subdivision: "outlying territory" },
  { code: "UM", name: "United States Minor Outlying Islands", subdivision: "outlying territory" },
  { code: "VI", name: "Virgin Islands, U.S.", subdivision: "outlying territory" },
  { code: "AL", name: "Alabama", subdivision: "state" },
  { code: "AK", name: "Alaska", subdivision: "state" },
  { code: "AZ", name: "Arizona", subdivision: "state" },
  { code: "AR", name: "Arkansas", subdivision: "state" },
  { code: "CA", name: "California", subdivision: "state" },
  { code: "CO", name: "Colorado", subdivision: "state" },
  { code: "CT", name: "Connecticut", subdivision: "state" },
  { code: "DE", name: "Delaware", subdivision: "state" },
  { code: "FL", name: "Florida", subdivision: "state" },
  { code: "GA", name: "Georgia", subdivision: "state" },
  { code: "HI", name: "Hawaii", subdivision: "state" },
  { code: "ID", name: "Idaho", subdivision: "state" },
  { code: "IL", name: "Illinois", subdivision: "state" },
  { code: "IN", name: "Indiana", subdivision: "state" },
  { code: "IA", name: "Iowa", subdivision: "state" },
  { code: "KS", name: "Kansas", subdivision: "state" },
  { code: "KY", name: "Kentucky", subdivision: "state" },
  { code: "LA", name: "Louisiana", subdivision: "state" },
  { code: "ME", name: "Maine", subdivision: "state" },
  { code: "MD", name: "Maryland", subdivision: "state" },
  { code: "MA", name: "Massachusetts", subdivision: "state" },
  { code: "MI", name: "Michigan", subdivision: "state" },
  { code: "MN", name: "Minnesota", subdivision: "state" },
  { code: "MS", name: "Mississippi", subdivision: "state" },
  { code: "MO", name: "Missouri", subdivision: "state" },
  { code: "MT", name: "Montana", subdivision: "state" },
  { code: "NE", name: "Nebraska", subdivision: "state" },
  { code: "NV", name: "Nevada", subdivision: "state" },
  { code: "NH", name: "New Hampshire", subdivision: "state" },
  { code: "NJ", name: "New Jersey", subdivision: "state" },
  { code: "NM", name: "New Mexico", subdivision: "state" },
  { code: "NY", name: "New York", subdivision: "state" },
  { code: "NC", name: "North Carolina", subdivision: "state" },
  { code: "ND", name: "North Dakota", subdivision: "state" },
  { code: "OH", name: "Ohio", subdivision: "state" },
  { code: "OK", name: "Oklahoma", subdivision: "state" },
  { code: "OR", name: "Oregon", subdivision: "state" },
  { code: "PA", name: "Pennsylvania", subdivision: "state" },
  { code: "RI", name: "Rhode Island", subdivision: "state" },
  { code: "SC", name: "South Carolina", subdivision: "state" },
  { code: "SD", name: "South Dakota", subdivision: "state" },
  { code: "TN", name: "Tennessee", subdivision: "state" },
  { code: "TX", name: "Texas", subdivision: "state" },
  { code: "UT", name: "Utah", subdivision: "state" },
  { code: "VT", name: "Vermont", subdivision: "state" },
  { code: "VA", name: "Virginia", subdivision: "state" },
  { code: "WA", name: "Washington", subdivision: "state" },
  { code: "WV", name: "West Virginia", subdivision: "state" },
  { code: "WI", name: "Wisconsin", subdivision: "state" },
  { code: "WY", name: "Wyoming", subdivision: "state" },
];

export const getStateShortForm = (name: string) => {
  for (let state of stateToRegion) {
    if (state.name === name) {
      return state.code;
    }
  }
  return name;
};

export const getStateLongForm = (name: string) => {
  for (let state of stateToRegion) {
    if (state.code === name) {
      return state.name;
    }
  }
  return name;
};
