// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "mention1": () => import("@/examples/components/mention/mention1") as Promise<{ default: ComponentType }>,
  "mention10": () => import("@/examples/components/mention/mention10") as Promise<{ default: ComponentType }>,
  "mention11": () => import("@/examples/components/mention/mention11") as Promise<{ default: ComponentType }>,
  "mention12": () => import("@/examples/components/mention/mention12") as Promise<{ default: ComponentType }>,
  "mention2": () => import("@/examples/components/mention/mention2") as Promise<{ default: ComponentType }>,
  "mention3": () => import("@/examples/components/mention/mention3") as Promise<{ default: ComponentType }>,
  "mention4": () => import("@/examples/components/mention/mention4") as Promise<{ default: ComponentType }>,
  "mention5": () => import("@/examples/components/mention/mention5") as Promise<{ default: ComponentType }>,
  "mention6": () => import("@/examples/components/mention/mention6") as Promise<{ default: ComponentType }>,
  "mention7": () => import("@/examples/components/mention/mention7") as Promise<{ default: ComponentType }>,
  "mention8": () => import("@/examples/components/mention/mention8") as Promise<{ default: ComponentType }>,
  "mention9": () => import("@/examples/components/mention/mention9") as Promise<{ default: ComponentType }>,
};
