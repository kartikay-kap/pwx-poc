import type { Alpine } from "alpinejs";

type Config = { open: boolean };

export function accordion(config: Config, Alpine: Alpine) {
  return {
    open: (config && config.open) || false,
    toggle() {
      this.open = !this.open;
    },
  };
}
