type PoolCalculator = {
  length: number;
  width: number;
  depth: number;
  result: string;
  calculateVolume: () => void;
  numberWithCommas: (x: number) => string;
};

export function poolCalculator(): PoolCalculator {
  return {
    length: 10,
    width: 20,
    depth: 6,
    result: "",
    numberWithCommas(x: number) {
      return x.toString().replace(/\B(?<!\.\d*)(?=(\d{3})+(?!\d))/g, ",");
    },
    calculateVolume() {
      if (
        isNaN(this.length) ||
        isNaN(this.width) ||
        isNaN(this.depth) ||
        this.length <= 0 ||
        this.width <= 0 ||
        this.depth <= 0
      ) {
        this.result = "Please enter valid numbers in metres.";
        return;
      }
      let volume = this.length * this.width * this.depth; // in cubic meters
      let volumeLitres = volume * 1000; // convert cubic meters to litres
      this.result = `Pool Volume: ${this.numberWithCommas(volumeLitres)} litres`;
    },
  };
}
