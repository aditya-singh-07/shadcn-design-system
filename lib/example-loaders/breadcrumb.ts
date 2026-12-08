// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "breadcrumb1": () => import("@/examples/components/breadcrumb/breadcrumb1") as Promise<{ default: ComponentType }>,
  "breadcrumb2": () => import("@/examples/components/breadcrumb/breadcrumb2") as Promise<{ default: ComponentType }>,
  "breadcrumb3": () => import("@/examples/components/breadcrumb/breadcrumb3") as Promise<{ default: ComponentType }>,
  "breadcrumb4": () => import("@/examples/components/breadcrumb/breadcrumb4") as Promise<{ default: ComponentType }>,
  "breadcrumb5": () => import("@/examples/components/breadcrumb/breadcrumb5") as Promise<{ default: ComponentType }>,
  "breadcrumb6": () => import("@/examples/components/breadcrumb/breadcrumb6") as Promise<{ default: ComponentType }>,
};
