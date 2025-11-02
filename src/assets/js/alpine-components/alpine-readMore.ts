import type { Alpine } from "alpinejs";

type Config = {
  maxDescLength: number;
  readMore: boolean;
  text: string;
  show: boolean;
  name: string;
};

export function readMore(config: Config, Alpine: Alpine) {
  return {
    maxDescLength: config.maxDescLength || 100,
    readMore: config.readMore || false,
    text: config.text || "",
    show: config?.show || false,
    name: config?.name || "",
    showPopup: false,
    get isTextLong() {
      return this.text.length > this.maxDescLength;
    },
    get shortText() {
      return this.isTextLong ? this.text.slice(0, this.maxDescLength) + "..." : this.text;
    },
    get shouldShowReadMore() {
      // console.log(this.text.length, "hello");
      return this.isTextLong;
    },
  };
}
