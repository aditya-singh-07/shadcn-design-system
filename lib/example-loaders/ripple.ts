// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "ripple1": () => import("@/examples/components/ripple/ripple1") as Promise<{ default: ComponentType }>,
  "ripple10": () => import("@/examples/components/ripple/ripple10") as Promise<{ default: ComponentType }>,
  "ripple2": () => import("@/examples/components/ripple/ripple2") as Promise<{ default: ComponentType }>,
  "ripple3": () => import("@/examples/components/ripple/ripple3") as Promise<{ default: ComponentType }>,
  "ripple4": () => import("@/examples/components/ripple/ripple4") as Promise<{ default: ComponentType }>,
  "ripple5": () => import("@/examples/components/ripple/ripple5") as Promise<{ default: ComponentType }>,
  "ripple6": () => import("@/examples/components/ripple/ripple6") as Promise<{ default: ComponentType }>,
  "ripple7": () => import("@/examples/components/ripple/ripple7") as Promise<{ default: ComponentType }>,
  "ripple8": () => import("@/examples/components/ripple/ripple8") as Promise<{ default: ComponentType }>,
  "ripple9": () => import("@/examples/components/ripple/ripple9") as Promise<{ default: ComponentType }>,
};
