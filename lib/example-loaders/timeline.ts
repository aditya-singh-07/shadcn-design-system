// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "timeline1": () => import("@/examples/components/timeline/timeline1") as Promise<{ default: ComponentType }>,
  "timeline2": () => import("@/examples/components/timeline/timeline2") as Promise<{ default: ComponentType }>,
  "timeline3": () => import("@/examples/components/timeline/timeline3") as Promise<{ default: ComponentType }>,
  "timeline4": () => import("@/examples/components/timeline/timeline4") as Promise<{ default: ComponentType }>,
  "timeline5": () => import("@/examples/components/timeline/timeline5") as Promise<{ default: ComponentType }>,
  "timeline6": () => import("@/examples/components/timeline/timeline6") as Promise<{ default: ComponentType }>,
};
