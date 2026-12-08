// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "marquee1": () => import("@/examples/components/marquee/marquee1") as Promise<{ default: ComponentType }>,
  "marquee10": () => import("@/examples/components/marquee/marquee10") as Promise<{ default: ComponentType }>,
  "marquee11": () => import("@/examples/components/marquee/marquee11") as Promise<{ default: ComponentType }>,
  "marquee2": () => import("@/examples/components/marquee/marquee2") as Promise<{ default: ComponentType }>,
  "marquee3": () => import("@/examples/components/marquee/marquee3") as Promise<{ default: ComponentType }>,
  "marquee4": () => import("@/examples/components/marquee/marquee4") as Promise<{ default: ComponentType }>,
  "marquee5": () => import("@/examples/components/marquee/marquee5") as Promise<{ default: ComponentType }>,
  "marquee6": () => import("@/examples/components/marquee/marquee6") as Promise<{ default: ComponentType }>,
  "marquee7": () => import("@/examples/components/marquee/marquee7") as Promise<{ default: ComponentType }>,
  "marquee8": () => import("@/examples/components/marquee/marquee8") as Promise<{ default: ComponentType }>,
  "marquee9": () => import("@/examples/components/marquee/marquee9") as Promise<{ default: ComponentType }>,
};
