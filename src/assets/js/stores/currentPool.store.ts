import type { Alpine, AlpineComponent } from "alpinejs";

type FMVStore = AlpineComponent<{
  poolData: any;
  currentPoolData: any;
  tempPoolData: any;
  setCurrentPool: (this: FMVStore, data: any) => void;
  resetCurrentPool: () => void;
  isFranchisePage: boolean;
}>;

export const currentPool = () => {
  window.Alpine.store("currentPool", {
    poolData: null,
    tempPoolData: null,
    isFranchisePage: false,
    init() {
      try {
        const currentPoolwerx = localStorage.getItem("currentPool");
        if (currentPoolwerx) {
          this.poolData = JSON.parse(currentPoolwerx);
        }
        const tempPoolwerx = localStorage.getItem("tempCurrentPool");
        if (tempPoolwerx) {
          this.tempPoolData = JSON.parse(tempPoolwerx);
        }
      } catch (e) {
        this.resetCurrentPool();
      }
    },
    get retriveCurrentSelectedPool() {
      if (this.poolData && this.poolData.name) {
        return this.poolData.name;
      }
      return "";
    },
    resetCurrentPool() {
      this.poolData = null;
      localStorage.removeItem("currentPool");
    },
    setCurrentPool(this: FMVStore, data: any) {
      this.poolData = data;
      if (this.poolData) {
        localStorage.setItem("currentPool", JSON.stringify(this.poolData));
      }
    },
    get currentPoolData() {
      if (!this.isFranchisePage && this.poolData) {
        return this.poolData;
      }
      if (this.isFranchisePage && this.tempPoolData) {
        return this.tempPoolData;
      }
      return null;
    },
    setTempPool(this: FMVStore, data: any) {
      this.tempPoolData = data;
      if (this.tempPoolData) {
        localStorage.setItem("tempCurrentPool", JSON.stringify(this.tempPoolData));
        this.isFranchisePage = true;
      }
    },
    removeTempPool() {
      this.tempPoolData = null;
      localStorage.removeItem("tempCurrentPool");
    },
  } as FMVStore);
};
