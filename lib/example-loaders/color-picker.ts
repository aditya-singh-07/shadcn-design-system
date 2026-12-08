// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "color-picker1": () => import("@/examples/components/color-picker/color-picker1") as Promise<{ default: ComponentType }>,
  "color-picker2": () => import("@/examples/components/color-picker/color-picker2") as Promise<{ default: ComponentType }>,
  "color-picker3": () => import("@/examples/components/color-picker/color-picker3") as Promise<{ default: ComponentType }>,
  "color-picker4": () => import("@/examples/components/color-picker/color-picker4") as Promise<{ default: ComponentType }>,
  "color-picker5": () => import("@/examples/components/color-picker/color-picker5") as Promise<{ default: ComponentType }>,
  "color-picker6": () => import("@/examples/components/color-picker/color-picker6") as Promise<{ default: ComponentType }>,
};
