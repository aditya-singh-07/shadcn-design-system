// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "prompt-input1": () => import("@/examples/components/prompt-input/prompt-input1") as Promise<{ default: ComponentType }>,
  "prompt-input10": () => import("@/examples/components/prompt-input/prompt-input10") as Promise<{ default: ComponentType }>,
  "prompt-input2": () => import("@/examples/components/prompt-input/prompt-input2") as Promise<{ default: ComponentType }>,
  "prompt-input3": () => import("@/examples/components/prompt-input/prompt-input3") as Promise<{ default: ComponentType }>,
  "prompt-input4": () => import("@/examples/components/prompt-input/prompt-input4") as Promise<{ default: ComponentType }>,
  "prompt-input5": () => import("@/examples/components/prompt-input/prompt-input5") as Promise<{ default: ComponentType }>,
  "prompt-input6": () => import("@/examples/components/prompt-input/prompt-input6") as Promise<{ default: ComponentType }>,
  "prompt-input7": () => import("@/examples/components/prompt-input/prompt-input7") as Promise<{ default: ComponentType }>,
  "prompt-input8": () => import("@/examples/components/prompt-input/prompt-input8") as Promise<{ default: ComponentType }>,
  "prompt-input9": () => import("@/examples/components/prompt-input/prompt-input9") as Promise<{ default: ComponentType }>,
};
