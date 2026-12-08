// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "data-grid1": () => import("@/examples/components/data-grid/data-grid1") as Promise<{ default: ComponentType }>,
  "data-grid10": () => import("@/examples/components/data-grid/data-grid10") as Promise<{ default: ComponentType }>,
  "data-grid11": () => import("@/examples/components/data-grid/data-grid11") as Promise<{ default: ComponentType }>,
  "data-grid12": () => import("@/examples/components/data-grid/data-grid12") as Promise<{ default: ComponentType }>,
  "data-grid2": () => import("@/examples/components/data-grid/data-grid2") as Promise<{ default: ComponentType }>,
  "data-grid3": () => import("@/examples/components/data-grid/data-grid3") as Promise<{ default: ComponentType }>,
  "data-grid4": () => import("@/examples/components/data-grid/data-grid4") as Promise<{ default: ComponentType }>,
  "data-grid5": () => import("@/examples/components/data-grid/data-grid5") as Promise<{ default: ComponentType }>,
  "data-grid6": () => import("@/examples/components/data-grid/data-grid6") as Promise<{ default: ComponentType }>,
  "data-grid7": () => import("@/examples/components/data-grid/data-grid7") as Promise<{ default: ComponentType }>,
  "data-grid8": () => import("@/examples/components/data-grid/data-grid8") as Promise<{ default: ComponentType }>,
  "data-grid9": () => import("@/examples/components/data-grid/data-grid9") as Promise<{ default: ComponentType }>,
};
