declare global {
  interface Window {
    dataLayer: LooseObject[];
  }

  type closeToAny = string | number | boolean | LooseObject | LooseObject[] | undefined;

  type LooseObject = {
    [key: string]: closeToAny;
  };
}

type DataLayerParams = {
  [key: string]: closeToAny;
};

window.dataLayer = window.dataLayer || [];

// Global Data Layer Event
export const dataLayerEvent = (name: string, { ...rest }: DataLayerParams) => {
  window.dataLayer = window.dataLayer || [];

  // Create push object with LooseObject-compatible structure
  const pushObj: LooseObject = {
    event: name,
    ...rest,
  };

  // Push object to the dataLayer
  window.dataLayer.push(pushObj);

  // console.log(name, "datalayer fired", data);
};

export const removeLastDataLayer = () => {
  if (Array.isArray(window.dataLayer) && window.dataLayer.length > 0) {
    window.dataLayer.pop();
  }
};
