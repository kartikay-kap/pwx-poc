import type { AlpineComponent } from "alpinejs";
import { dataLayerEvent } from "~/utils/dataLayer";

export type DataLayerStore = AlpineComponent<{
  datalayerPage: (event: string, details: LooseObject) => void;
  waitForDataLayer: (timeout?: number) => Promise<boolean>;
}>;

export const dataLayerStore = () => {
  window.Alpine.store("datalayer", {
    async datalayerPage(event, details) {
      const dataLayerReady = await this.waitForDataLayer();
      if (dataLayerReady) {
        dataLayerEvent(event, { ...details });
      }
    },
    waitForDataLayer(timeout = 10000) {
      return new Promise((resolve) => {
        if (window.dataLayer && typeof window.dataLayer.push === "function" && window.dataLayer.length > 0) {
          return resolve(true);
        }

        const intervalId = setInterval(() => {
          if (window.dataLayer && typeof window.dataLayer.push === "function" && window.dataLayer.length > 0) {
            clearInterval(intervalId);
            resolve(true);
          }
        }, 50);

        setTimeout(() => {
          clearInterval(intervalId);
          resolve(false);
        }, timeout);
      });
    },
  } as DataLayerStore);
};
