// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "map1": () => import("@/examples/components/map/map1") as Promise<{ default: ComponentType }>,
  "map2": () => import("@/examples/components/map/map2") as Promise<{ default: ComponentType }>,
  "map3": () => import("@/examples/components/map/map3") as Promise<{ default: ComponentType }>,
  "map4": () => import("@/examples/components/map/map4") as Promise<{ default: ComponentType }>,
  "map5": () => import("@/examples/components/map/map5") as Promise<{ default: ComponentType }>,
};
