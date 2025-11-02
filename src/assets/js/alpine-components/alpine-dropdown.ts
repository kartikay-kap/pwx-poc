import type { Alpine } from "alpinejs";

export function dropDown(config: any, Alpine: Alpine) {
  return {
    openDropdown: false,
    toggleDrop() {
      this.openDropdown = !this.openDropdown;
    },
  };
}
