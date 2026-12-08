// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "repeater1": () => import("@/examples/components/repeater/repeater1") as Promise<{ default: ComponentType }>,
  "repeater2": () => import("@/examples/components/repeater/repeater2") as Promise<{ default: ComponentType }>,
  "repeater3": () => import("@/examples/components/repeater/repeater3") as Promise<{ default: ComponentType }>,
  "repeater4": () => import("@/examples/components/repeater/repeater4") as Promise<{ default: ComponentType }>,
  "repeater5": () => import("@/examples/components/repeater/repeater5") as Promise<{ default: ComponentType }>,
  "repeater6": () => import("@/examples/components/repeater/repeater6") as Promise<{ default: ComponentType }>,
};
