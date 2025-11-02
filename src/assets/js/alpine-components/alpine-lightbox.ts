import type { AlpineComponent } from "alpinejs";
import type { ImageType } from "~/components/Base/BaseImage.astro";
import { extractVideoUrl } from "~/utils/string/videoUrlMatcher";

type Config = {
  open?: boolean;
  videoUrl: string;
  image?: ImageType;
};

type Lightbox = AlpineComponent<{
  open: boolean;
  videoUrl: string;
  image?: ImageType;
  init: () => void;
  openLightbox: (videoUrl?: string, image?: ImageType) => void;
  toggle: () => void;
}>;

export function lightbox(config: Config) {
  return <Lightbox>{
    open: config?.open ? config?.open : false,
    videoUrl: config.videoUrl ? config.videoUrl : "",
    image: config?.image ? config?.image : undefined,

    init() {
      this.$watch("open", (value) => {
        const videoIframe = this?.$refs?.lightboxIframe as HTMLIFrameElement;
        const image = this?.$refs?.lightboxImage as HTMLImageElement;

        if (value && !!videoIframe && this.videoUrl) {
          image?.parentElement?.classList?.add("hidden");
          videoIframe?.parentElement?.classList.remove("hidden");

          videoIframe.src = this.videoUrl;
        } else if (value && !!image && !!this.image?.filename) {
          videoIframe?.parentElement?.classList?.add("hidden");
          image?.parentElement?.classList.remove("hidden");

          image.src = this.image?.filename;
          image.alt = this.image?.alt || "";
        } else {
          videoIframe.src = "";
          image.src = "";
          image.alt = "";
        }
      });
    },

    openLightbox(videoUrl, image) {
      if (videoUrl) {
        this.image = undefined;
        const videoSrc = extractVideoUrl(videoUrl);

        if (videoSrc) {
          this.videoUrl = videoSrc;
          this.open = true;
        }
      }

      if (image) {
        this.videoUrl = "";
        this.image = image;
        this.open = true;
      }
    },
    toggle() {
      this.open = !this.open;
    },
  };
}
