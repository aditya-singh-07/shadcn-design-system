// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "chart-component1": () => import("@/examples/components/chart/chart-component1") as Promise<{ default: ComponentType }>,
  "chart-component10": () => import("@/examples/components/chart/chart-component10") as Promise<{ default: ComponentType }>,
  "chart-component11": () => import("@/examples/components/chart/chart-component11") as Promise<{ default: ComponentType }>,
  "chart-component12": () => import("@/examples/components/chart/chart-component12") as Promise<{ default: ComponentType }>,
  "chart-component13": () => import("@/examples/components/chart/chart-component13") as Promise<{ default: ComponentType }>,
  "chart-component2": () => import("@/examples/components/chart/chart-component2") as Promise<{ default: ComponentType }>,
  "chart-component3": () => import("@/examples/components/chart/chart-component3") as Promise<{ default: ComponentType }>,
  "chart-component4": () => import("@/examples/components/chart/chart-component4") as Promise<{ default: ComponentType }>,
  "chart-component5": () => import("@/examples/components/chart/chart-component5") as Promise<{ default: ComponentType }>,
  "chart-component6": () => import("@/examples/components/chart/chart-component6") as Promise<{ default: ComponentType }>,
  "chart-component7": () => import("@/examples/components/chart/chart-component7") as Promise<{ default: ComponentType }>,
  "chart-component8": () => import("@/examples/components/chart/chart-component8") as Promise<{ default: ComponentType }>,
  "chart-component9": () => import("@/examples/components/chart/chart-component9") as Promise<{ default: ComponentType }>,
};
