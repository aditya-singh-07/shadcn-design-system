// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "tour1": () => import("@/examples/components/tour/tour1") as Promise<{ default: ComponentType }>,
  "tour10": () => import("@/examples/components/tour/tour10") as Promise<{ default: ComponentType }>,
  "tour2": () => import("@/examples/components/tour/tour2") as Promise<{ default: ComponentType }>,
  "tour3": () => import("@/examples/components/tour/tour3") as Promise<{ default: ComponentType }>,
  "tour4": () => import("@/examples/components/tour/tour4") as Promise<{ default: ComponentType }>,
  "tour5": () => import("@/examples/components/tour/tour5") as Promise<{ default: ComponentType }>,
  "tour6": () => import("@/examples/components/tour/tour6") as Promise<{ default: ComponentType }>,
  "tour7": () => import("@/examples/components/tour/tour7") as Promise<{ default: ComponentType }>,
  "tour8": () => import("@/examples/components/tour/tour8") as Promise<{ default: ComponentType }>,
  "tour9": () => import("@/examples/components/tour/tour9") as Promise<{ default: ComponentType }>,
};
