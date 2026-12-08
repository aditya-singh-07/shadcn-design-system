// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "counter1": () => import("@/examples/components/counter/counter1") as Promise<{ default: ComponentType }>,
  "counter2": () => import("@/examples/components/counter/counter2") as Promise<{ default: ComponentType }>,
  "counter3": () => import("@/examples/components/counter/counter3") as Promise<{ default: ComponentType }>,
  "counter4": () => import("@/examples/components/counter/counter4") as Promise<{ default: ComponentType }>,
  "counter5": () => import("@/examples/components/counter/counter5") as Promise<{ default: ComponentType }>,
  "counter6": () => import("@/examples/components/counter/counter6") as Promise<{ default: ComponentType }>,
  "counter7": () => import("@/examples/components/counter/counter7") as Promise<{ default: ComponentType }>,
  "counter8": () => import("@/examples/components/counter/counter8") as Promise<{ default: ComponentType }>,
  "counter9": () => import("@/examples/components/counter/counter9") as Promise<{ default: ComponentType }>,
};
