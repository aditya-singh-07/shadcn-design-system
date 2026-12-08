// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "confetti1": () => import("@/examples/components/confetti/confetti1") as Promise<{ default: ComponentType }>,
  "confetti10": () => import("@/examples/components/confetti/confetti10") as Promise<{ default: ComponentType }>,
  "confetti2": () => import("@/examples/components/confetti/confetti2") as Promise<{ default: ComponentType }>,
  "confetti3": () => import("@/examples/components/confetti/confetti3") as Promise<{ default: ComponentType }>,
  "confetti4": () => import("@/examples/components/confetti/confetti4") as Promise<{ default: ComponentType }>,
  "confetti5": () => import("@/examples/components/confetti/confetti5") as Promise<{ default: ComponentType }>,
  "confetti6": () => import("@/examples/components/confetti/confetti6") as Promise<{ default: ComponentType }>,
  "confetti7": () => import("@/examples/components/confetti/confetti7") as Promise<{ default: ComponentType }>,
  "confetti8": () => import("@/examples/components/confetti/confetti8") as Promise<{ default: ComponentType }>,
  "confetti9": () => import("@/examples/components/confetti/confetti9") as Promise<{ default: ComponentType }>,
};
