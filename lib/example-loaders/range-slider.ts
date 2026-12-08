// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "range-slider1": () => import("@/examples/components/range-slider/range-slider1") as Promise<{ default: ComponentType }>,
  "range-slider10": () => import("@/examples/components/range-slider/range-slider10") as Promise<{ default: ComponentType }>,
  "range-slider11": () => import("@/examples/components/range-slider/range-slider11") as Promise<{ default: ComponentType }>,
  "range-slider12": () => import("@/examples/components/range-slider/range-slider12") as Promise<{ default: ComponentType }>,
  "range-slider13": () => import("@/examples/components/range-slider/range-slider13") as Promise<{ default: ComponentType }>,
  "range-slider14": () => import("@/examples/components/range-slider/range-slider14") as Promise<{ default: ComponentType }>,
  "range-slider15": () => import("@/examples/components/range-slider/range-slider15") as Promise<{ default: ComponentType }>,
  "range-slider2": () => import("@/examples/components/range-slider/range-slider2") as Promise<{ default: ComponentType }>,
  "range-slider3": () => import("@/examples/components/range-slider/range-slider3") as Promise<{ default: ComponentType }>,
  "range-slider4": () => import("@/examples/components/range-slider/range-slider4") as Promise<{ default: ComponentType }>,
  "range-slider5": () => import("@/examples/components/range-slider/range-slider5") as Promise<{ default: ComponentType }>,
  "range-slider6": () => import("@/examples/components/range-slider/range-slider6") as Promise<{ default: ComponentType }>,
  "range-slider7": () => import("@/examples/components/range-slider/range-slider7") as Promise<{ default: ComponentType }>,
  "range-slider8": () => import("@/examples/components/range-slider/range-slider8") as Promise<{ default: ComponentType }>,
  "range-slider9": () => import("@/examples/components/range-slider/range-slider9") as Promise<{ default: ComponentType }>,
};
