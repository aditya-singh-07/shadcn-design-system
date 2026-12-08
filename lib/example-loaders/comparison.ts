// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "comparison1": () => import("@/examples/components/comparison/comparison1") as Promise<{ default: ComponentType }>,
  "comparison10": () => import("@/examples/components/comparison/comparison10") as Promise<{ default: ComponentType }>,
  "comparison2": () => import("@/examples/components/comparison/comparison2") as Promise<{ default: ComponentType }>,
  "comparison3": () => import("@/examples/components/comparison/comparison3") as Promise<{ default: ComponentType }>,
  "comparison4": () => import("@/examples/components/comparison/comparison4") as Promise<{ default: ComponentType }>,
  "comparison5": () => import("@/examples/components/comparison/comparison5") as Promise<{ default: ComponentType }>,
  "comparison6": () => import("@/examples/components/comparison/comparison6") as Promise<{ default: ComponentType }>,
  "comparison7": () => import("@/examples/components/comparison/comparison7") as Promise<{ default: ComponentType }>,
  "comparison8": () => import("@/examples/components/comparison/comparison8") as Promise<{ default: ComponentType }>,
  "comparison9": () => import("@/examples/components/comparison/comparison9") as Promise<{ default: ComponentType }>,
};
