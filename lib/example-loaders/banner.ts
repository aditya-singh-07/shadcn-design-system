// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "banner1": () => import("@/examples/components/banner/banner1") as Promise<{ default: ComponentType }>,
  "banner2": () => import("@/examples/components/banner/banner2") as Promise<{ default: ComponentType }>,
  "banner3": () => import("@/examples/components/banner/banner3") as Promise<{ default: ComponentType }>,
  "banner4": () => import("@/examples/components/banner/banner4") as Promise<{ default: ComponentType }>,
  "banner5": () => import("@/examples/components/banner/banner5") as Promise<{ default: ComponentType }>,
  "banner6": () => import("@/examples/components/banner/banner6") as Promise<{ default: ComponentType }>,
  "banner7": () => import("@/examples/components/banner/banner7") as Promise<{ default: ComponentType }>,
  "banner8": () => import("@/examples/components/banner/banner8") as Promise<{ default: ComponentType }>,
  "banner9": () => import("@/examples/components/banner/banner9") as Promise<{ default: ComponentType }>,
};
