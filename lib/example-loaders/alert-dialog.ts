// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "alert-dialog1": () => import("@/examples/components/alert-dialog/alert-dialog1") as Promise<{ default: ComponentType }>,
  "alert-dialog10": () => import("@/examples/components/alert-dialog/alert-dialog10") as Promise<{ default: ComponentType }>,
  "alert-dialog11": () => import("@/examples/components/alert-dialog/alert-dialog11") as Promise<{ default: ComponentType }>,
  "alert-dialog2": () => import("@/examples/components/alert-dialog/alert-dialog2") as Promise<{ default: ComponentType }>,
  "alert-dialog3": () => import("@/examples/components/alert-dialog/alert-dialog3") as Promise<{ default: ComponentType }>,
  "alert-dialog4": () => import("@/examples/components/alert-dialog/alert-dialog4") as Promise<{ default: ComponentType }>,
  "alert-dialog5": () => import("@/examples/components/alert-dialog/alert-dialog5") as Promise<{ default: ComponentType }>,
  "alert-dialog6": () => import("@/examples/components/alert-dialog/alert-dialog6") as Promise<{ default: ComponentType }>,
  "alert-dialog7": () => import("@/examples/components/alert-dialog/alert-dialog7") as Promise<{ default: ComponentType }>,
  "alert-dialog8": () => import("@/examples/components/alert-dialog/alert-dialog8") as Promise<{ default: ComponentType }>,
};
