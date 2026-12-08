// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "sortable1": () => import("@/examples/components/sortable/sortable1") as Promise<{ default: ComponentType }>,
  "sortable10": () => import("@/examples/components/sortable/sortable10") as Promise<{ default: ComponentType }>,
  "sortable11": () => import("@/examples/components/sortable/sortable11") as Promise<{ default: ComponentType }>,
  "sortable12": () => import("@/examples/components/sortable/sortable12") as Promise<{ default: ComponentType }>,
  "sortable13": () => import("@/examples/components/sortable/sortable13") as Promise<{ default: ComponentType }>,
  "sortable14": () => import("@/examples/components/sortable/sortable14") as Promise<{ default: ComponentType }>,
  "sortable2": () => import("@/examples/components/sortable/sortable2") as Promise<{ default: ComponentType }>,
  "sortable3": () => import("@/examples/components/sortable/sortable3") as Promise<{ default: ComponentType }>,
  "sortable4": () => import("@/examples/components/sortable/sortable4") as Promise<{ default: ComponentType }>,
  "sortable5": () => import("@/examples/components/sortable/sortable5") as Promise<{ default: ComponentType }>,
  "sortable6": () => import("@/examples/components/sortable/sortable6") as Promise<{ default: ComponentType }>,
  "sortable7": () => import("@/examples/components/sortable/sortable7") as Promise<{ default: ComponentType }>,
  "sortable8": () => import("@/examples/components/sortable/sortable8") as Promise<{ default: ComponentType }>,
  "sortable9": () => import("@/examples/components/sortable/sortable9") as Promise<{ default: ComponentType }>,
};
