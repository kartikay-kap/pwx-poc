import type { Alpine } from "alpinejs";

import type { DataLayerStore } from "../assets/js/stores/dataLayer.store";
declare global {
  interface AlpineStore extends Alpine {
    $store: {
      datalayer: DataLayerStore;
    };
  }
  interface Window {
    Alpine: AlpineStore;
    dataLayer: Record<string, number>[];
  }

  type LooseObject = {
    [key: string]: string | number | boolean;
  };
}

type sectionOptions = {
  topSpacing: string;
  bottomSpacing: string;
  theme: string;
};
