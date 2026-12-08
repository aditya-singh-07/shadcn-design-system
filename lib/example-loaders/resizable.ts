// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "resizable1": () => import("@/examples/components/resizable/resizable1") as Promise<{ default: ComponentType }>,
  "resizable10": () => import("@/examples/components/resizable/resizable10") as Promise<{ default: ComponentType }>,
  "resizable11": () => import("@/examples/components/resizable/resizable11") as Promise<{ default: ComponentType }>,
  "resizable12": () => import("@/examples/components/resizable/resizable12") as Promise<{ default: ComponentType }>,
  "resizable13": () => import("@/examples/components/resizable/resizable13") as Promise<{ default: ComponentType }>,
  "resizable14": () => import("@/examples/components/resizable/resizable14") as Promise<{ default: ComponentType }>,
  "resizable15": () => import("@/examples/components/resizable/resizable15") as Promise<{ default: ComponentType }>,
  "resizable2": () => import("@/examples/components/resizable/resizable2") as Promise<{ default: ComponentType }>,
  "resizable3": () => import("@/examples/components/resizable/resizable3") as Promise<{ default: ComponentType }>,
  "resizable4": () => import("@/examples/components/resizable/resizable4") as Promise<{ default: ComponentType }>,
  "resizable5": () => import("@/examples/components/resizable/resizable5") as Promise<{ default: ComponentType }>,
  "resizable6": () => import("@/examples/components/resizable/resizable6") as Promise<{ default: ComponentType }>,
  "resizable7": () => import("@/examples/components/resizable/resizable7") as Promise<{ default: ComponentType }>,
  "resizable8": () => import("@/examples/components/resizable/resizable8") as Promise<{ default: ComponentType }>,
  "resizable9": () => import("@/examples/components/resizable/resizable9") as Promise<{ default: ComponentType }>,
};
