type Config = {
  src: string;
};

export function videoModal(config: Config) {
  return {
    openVideoModal: false,
    videoUrl: config.src ? config.src : "",

    init() {
      this.$watch("openVideoModal", (value) => {
        const videoIframe = this.$refs.iframe;
        let isLockedVideo = false;
        const splitId = this.videoUrl.split("?");

        if (splitId.length > 1) {
          isLockedVideo = true;
        }
        if (value) {
          document.body.style.overflow = "hidden";

          if (this.videoUrl !== "" && this.videoUrl !== null && this.videoUrl !== undefined) {
            if (videoIframe !== "") {
              if (isLockedVideo) {
                videoIframe.src = `${this.videoUrl}&autoplay=1&muted=0`;
              } else {
                videoIframe.src = `${this.videoUrl}?autoplay=1&muted=0`;
              }
            }
          } else {
            videoIframe.src = videoIframe?.src + "?&autoplay=1&muted=0";
          }
        } else {
          document.body.style.overflow = "";
          if (this.videoUrl !== "" && this.videoUrl !== null && this.videoUrl !== undefined) {
            videoIframe.src = "";
          } else {
            videoIframe.src = videoIframe?.dataset?.src;
          }
        }
      });
    },

    openPopupViaButton(src: string, type: string) {
      const url = src?.startsWith("https://www.youtube.com") ? src : `https://player.vimeo.com/video/${src}`;
      this.videoUrl = url;
      this.openVideoModal = true;
    },
    isOpen() {
      return this.openVideoModal;
    },
    toggle() {
      this.openVideoModal = !this.openVideoModal;
      const navWrapper = document.querySelectorAll(".js-dropdown-desktop");

      if (navWrapper) {
        navWrapper.forEach((item) => {
          item.style.display = "none";
        });
      }
    },
  };
}
