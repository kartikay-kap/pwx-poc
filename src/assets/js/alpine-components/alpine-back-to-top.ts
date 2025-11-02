export function backToTop() {
  return {
    goToTop() {
      // scrollRefresh();
      // const headerHeight = document.querySelector("header")?.offsetHeight;
      setTimeout(() => {
        window.scrollTo(0, 0);
      }, 100);
    },

    goToNearestSection(e: Event) {
      const event: any = e;

      const target = event.currentTarget;

      if (event !== null) {
        const section = target.closest("section");

        let offsetHeight = section.offsetTop;
        const headerHeight = document.querySelector("header")?.offsetHeight;
        if (headerHeight) {
          offsetHeight = offsetHeight - headerHeight;
        }
        setTimeout(() => {
          window.scrollTo({
            top: offsetHeight - 100,
            behavior: "smooth",
          });
        }, 100);
      }
    },

    init() {},
  };
}
