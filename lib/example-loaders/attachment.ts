// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "attachment1": () => import("@/examples/components/attachment/attachment1") as Promise<{ default: ComponentType }>,
  "attachment2": () => import("@/examples/components/attachment/attachment2") as Promise<{ default: ComponentType }>,
  "attachment3": () => import("@/examples/components/attachment/attachment3") as Promise<{ default: ComponentType }>,
  "attachment4": () => import("@/examples/components/attachment/attachment4") as Promise<{ default: ComponentType }>,
  "attachment5": () => import("@/examples/components/attachment/attachment5") as Promise<{ default: ComponentType }>,
};
