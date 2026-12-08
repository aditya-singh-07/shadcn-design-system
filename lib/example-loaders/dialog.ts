// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "dialog1": () => import("@/examples/components/dialog/dialog1") as Promise<{ default: ComponentType }>,
  "dialog10": () => import("@/examples/components/dialog/dialog10") as Promise<{ default: ComponentType }>,
  "dialog11": () => import("@/examples/components/dialog/dialog11") as Promise<{ default: ComponentType }>,
  "dialog12": () => import("@/examples/components/dialog/dialog12") as Promise<{ default: ComponentType }>,
  "dialog13": () => import("@/examples/components/dialog/dialog13") as Promise<{ default: ComponentType }>,
  "dialog2": () => import("@/examples/components/dialog/dialog2") as Promise<{ default: ComponentType }>,
  "dialog3": () => import("@/examples/components/dialog/dialog3") as Promise<{ default: ComponentType }>,
  "dialog4": () => import("@/examples/components/dialog/dialog4") as Promise<{ default: ComponentType }>,
  "dialog5": () => import("@/examples/components/dialog/dialog5") as Promise<{ default: ComponentType }>,
  "dialog6": () => import("@/examples/components/dialog/dialog6") as Promise<{ default: ComponentType }>,
  "dialog7": () => import("@/examples/components/dialog/dialog7") as Promise<{ default: ComponentType }>,
  "dialog8": () => import("@/examples/components/dialog/dialog8") as Promise<{ default: ComponentType }>,
  "dialog9": () => import("@/examples/components/dialog/dialog9") as Promise<{ default: ComponentType }>,
};
