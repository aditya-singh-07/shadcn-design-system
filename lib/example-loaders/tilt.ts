// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "tilt1": () => import("@/examples/components/tilt/tilt1") as Promise<{ default: ComponentType }>,
  "tilt2": () => import("@/examples/components/tilt/tilt2") as Promise<{ default: ComponentType }>,
  "tilt3": () => import("@/examples/components/tilt/tilt3") as Promise<{ default: ComponentType }>,
  "tilt4": () => import("@/examples/components/tilt/tilt4") as Promise<{ default: ComponentType }>,
  "tilt5": () => import("@/examples/components/tilt/tilt5") as Promise<{ default: ComponentType }>,
  "tilt6": () => import("@/examples/components/tilt/tilt6") as Promise<{ default: ComponentType }>,
  "tilt7": () => import("@/examples/components/tilt/tilt7") as Promise<{ default: ComponentType }>,
  "tilt8": () => import("@/examples/components/tilt/tilt8") as Promise<{ default: ComponentType }>,
};
