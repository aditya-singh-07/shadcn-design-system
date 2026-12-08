// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "mask-input1": () => import("@/examples/components/mask-input/mask-input1") as Promise<{ default: ComponentType }>,
  "mask-input2": () => import("@/examples/components/mask-input/mask-input2") as Promise<{ default: ComponentType }>,
  "mask-input3": () => import("@/examples/components/mask-input/mask-input3") as Promise<{ default: ComponentType }>,
  "mask-input4": () => import("@/examples/components/mask-input/mask-input4") as Promise<{ default: ComponentType }>,
  "mask-input5": () => import("@/examples/components/mask-input/mask-input5") as Promise<{ default: ComponentType }>,
  "mask-input6": () => import("@/examples/components/mask-input/mask-input6") as Promise<{ default: ComponentType }>,
  "mask-input7": () => import("@/examples/components/mask-input/mask-input7") as Promise<{ default: ComponentType }>,
  "mask-input8": () => import("@/examples/components/mask-input/mask-input8") as Promise<{ default: ComponentType }>,
};
