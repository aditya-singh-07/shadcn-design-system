// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "shineborder1": () => import("@/examples/components/shine-border/shineborder1") as Promise<{ default: ComponentType }>,
  "shineborder10": () => import("@/examples/components/shine-border/shineborder10") as Promise<{ default: ComponentType }>,
  "shineborder11": () => import("@/examples/components/shine-border/shineborder11") as Promise<{ default: ComponentType }>,
  "shineborder12": () => import("@/examples/components/shine-border/shineborder12") as Promise<{ default: ComponentType }>,
  "shineborder13": () => import("@/examples/components/shine-border/shineborder13") as Promise<{ default: ComponentType }>,
  "shineborder14": () => import("@/examples/components/shine-border/shineborder14") as Promise<{ default: ComponentType }>,
  "shineborder15": () => import("@/examples/components/shine-border/shineborder15") as Promise<{ default: ComponentType }>,
  "shineborder16": () => import("@/examples/components/shine-border/shineborder16") as Promise<{ default: ComponentType }>,
  "shineborder2": () => import("@/examples/components/shine-border/shineborder2") as Promise<{ default: ComponentType }>,
  "shineborder3": () => import("@/examples/components/shine-border/shineborder3") as Promise<{ default: ComponentType }>,
  "shineborder4": () => import("@/examples/components/shine-border/shineborder4") as Promise<{ default: ComponentType }>,
  "shineborder5": () => import("@/examples/components/shine-border/shineborder5") as Promise<{ default: ComponentType }>,
  "shineborder6": () => import("@/examples/components/shine-border/shineborder6") as Promise<{ default: ComponentType }>,
  "shineborder7": () => import("@/examples/components/shine-border/shineborder7") as Promise<{ default: ComponentType }>,
  "shineborder8": () => import("@/examples/components/shine-border/shineborder8") as Promise<{ default: ComponentType }>,
  "shineborder9": () => import("@/examples/components/shine-border/shineborder9") as Promise<{ default: ComponentType }>,
};
