import type { Alpine } from "alpinejs";

export function showMore(Alpine: Alpine) {
  return {
    expand: false,
    toggleDescription() {
      this.expand = !this.expand;
    },
  };
}
