// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "autocomplete1": () => import("@/examples/components/autocomplete/autocomplete1") as Promise<{ default: ComponentType }>,
  "autocomplete2": () => import("@/examples/components/autocomplete/autocomplete2") as Promise<{ default: ComponentType }>,
  "autocomplete3": () => import("@/examples/components/autocomplete/autocomplete3") as Promise<{ default: ComponentType }>,
  "autocomplete4": () => import("@/examples/components/autocomplete/autocomplete4") as Promise<{ default: ComponentType }>,
  "autocomplete5": () => import("@/examples/components/autocomplete/autocomplete5") as Promise<{ default: ComponentType }>,
};
