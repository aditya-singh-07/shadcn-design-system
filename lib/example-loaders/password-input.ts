// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "password-input1": () => import("@/examples/components/password-input/password-input1") as Promise<{ default: ComponentType }>,
  "password-input10": () => import("@/examples/components/password-input/password-input10") as Promise<{ default: ComponentType }>,
  "password-input11": () => import("@/examples/components/password-input/password-input11") as Promise<{ default: ComponentType }>,
  "password-input12": () => import("@/examples/components/password-input/password-input12") as Promise<{ default: ComponentType }>,
  "password-input13": () => import("@/examples/components/password-input/password-input13") as Promise<{ default: ComponentType }>,
  "password-input2": () => import("@/examples/components/password-input/password-input2") as Promise<{ default: ComponentType }>,
  "password-input3": () => import("@/examples/components/password-input/password-input3") as Promise<{ default: ComponentType }>,
  "password-input4": () => import("@/examples/components/password-input/password-input4") as Promise<{ default: ComponentType }>,
  "password-input5": () => import("@/examples/components/password-input/password-input5") as Promise<{ default: ComponentType }>,
  "password-input6": () => import("@/examples/components/password-input/password-input6") as Promise<{ default: ComponentType }>,
  "password-input7": () => import("@/examples/components/password-input/password-input7") as Promise<{ default: ComponentType }>,
  "password-input8": () => import("@/examples/components/password-input/password-input8") as Promise<{ default: ComponentType }>,
  "password-input9": () => import("@/examples/components/password-input/password-input9") as Promise<{ default: ComponentType }>,
};
