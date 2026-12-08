// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "masonry1": () => import("@/examples/components/masonry/masonry1") as Promise<{ default: ComponentType }>,
  "masonry2": () => import("@/examples/components/masonry/masonry2") as Promise<{ default: ComponentType }>,
  "masonry3": () => import("@/examples/components/masonry/masonry3") as Promise<{ default: ComponentType }>,
  "masonry4": () => import("@/examples/components/masonry/masonry4") as Promise<{ default: ComponentType }>,
  "masonry5": () => import("@/examples/components/masonry/masonry5") as Promise<{ default: ComponentType }>,
  "masonry6": () => import("@/examples/components/masonry/masonry6") as Promise<{ default: ComponentType }>,
  "masonry7": () => import("@/examples/components/masonry/masonry7") as Promise<{ default: ComponentType }>,
  "masonry8": () => import("@/examples/components/masonry/masonry8") as Promise<{ default: ComponentType }>,
  "masonry9": () => import("@/examples/components/masonry/masonry9") as Promise<{ default: ComponentType }>,
};
