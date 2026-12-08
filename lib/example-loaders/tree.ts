// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "tree1": () => import("@/examples/components/tree/tree1") as Promise<{ default: ComponentType }>,
  "tree10": () => import("@/examples/components/tree/tree10") as Promise<{ default: ComponentType }>,
  "tree2": () => import("@/examples/components/tree/tree2") as Promise<{ default: ComponentType }>,
  "tree3": () => import("@/examples/components/tree/tree3") as Promise<{ default: ComponentType }>,
  "tree4": () => import("@/examples/components/tree/tree4") as Promise<{ default: ComponentType }>,
  "tree5": () => import("@/examples/components/tree/tree5") as Promise<{ default: ComponentType }>,
  "tree6": () => import("@/examples/components/tree/tree6") as Promise<{ default: ComponentType }>,
  "tree7": () => import("@/examples/components/tree/tree7") as Promise<{ default: ComponentType }>,
  "tree8": () => import("@/examples/components/tree/tree8") as Promise<{ default: ComponentType }>,
  "tree9": () => import("@/examples/components/tree/tree9") as Promise<{ default: ComponentType }>,
};
