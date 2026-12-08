// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "number-input1": () => import("@/examples/components/number-input/number-input1") as Promise<{ default: ComponentType }>,
  "number-input10": () => import("@/examples/components/number-input/number-input10") as Promise<{ default: ComponentType }>,
  "number-input11": () => import("@/examples/components/number-input/number-input11") as Promise<{ default: ComponentType }>,
  "number-input12": () => import("@/examples/components/number-input/number-input12") as Promise<{ default: ComponentType }>,
  "number-input13": () => import("@/examples/components/number-input/number-input13") as Promise<{ default: ComponentType }>,
  "number-input14": () => import("@/examples/components/number-input/number-input14") as Promise<{ default: ComponentType }>,
  "number-input15": () => import("@/examples/components/number-input/number-input15") as Promise<{ default: ComponentType }>,
  "number-input2": () => import("@/examples/components/number-input/number-input2") as Promise<{ default: ComponentType }>,
  "number-input3": () => import("@/examples/components/number-input/number-input3") as Promise<{ default: ComponentType }>,
  "number-input4": () => import("@/examples/components/number-input/number-input4") as Promise<{ default: ComponentType }>,
  "number-input5": () => import("@/examples/components/number-input/number-input5") as Promise<{ default: ComponentType }>,
  "number-input6": () => import("@/examples/components/number-input/number-input6") as Promise<{ default: ComponentType }>,
  "number-input7": () => import("@/examples/components/number-input/number-input7") as Promise<{ default: ComponentType }>,
  "number-input8": () => import("@/examples/components/number-input/number-input8") as Promise<{ default: ComponentType }>,
  "number-input9": () => import("@/examples/components/number-input/number-input9") as Promise<{ default: ComponentType }>,
};
