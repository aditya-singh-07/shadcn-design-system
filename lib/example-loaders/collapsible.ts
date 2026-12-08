// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "collapsible1": () => import("@/examples/components/collapsible/collapsible1") as Promise<{ default: ComponentType }>,
  "collapsible2": () => import("@/examples/components/collapsible/collapsible2") as Promise<{ default: ComponentType }>,
  "collapsible3": () => import("@/examples/components/collapsible/collapsible3") as Promise<{ default: ComponentType }>,
  "collapsible4": () => import("@/examples/components/collapsible/collapsible4") as Promise<{ default: ComponentType }>,
  "collapsible5": () => import("@/examples/components/collapsible/collapsible5") as Promise<{ default: ComponentType }>,
  "collapsible6": () => import("@/examples/components/collapsible/collapsible6") as Promise<{ default: ComponentType }>,
  "collapsible7": () => import("@/examples/components/collapsible/collapsible7") as Promise<{ default: ComponentType }>,
  "collapsible8": () => import("@/examples/components/collapsible/collapsible8") as Promise<{ default: ComponentType }>,
};
