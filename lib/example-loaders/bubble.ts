// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "bubble1": () => import("@/examples/components/bubble/bubble1") as Promise<{ default: ComponentType }>,
  "bubble2": () => import("@/examples/components/bubble/bubble2") as Promise<{ default: ComponentType }>,
  "bubble3": () => import("@/examples/components/bubble/bubble3") as Promise<{ default: ComponentType }>,
  "bubble4": () => import("@/examples/components/bubble/bubble4") as Promise<{ default: ComponentType }>,
  "bubble5": () => import("@/examples/components/bubble/bubble5") as Promise<{ default: ComponentType }>,
  "bubble6": () => import("@/examples/components/bubble/bubble6") as Promise<{ default: ComponentType }>,
  "bubble7": () => import("@/examples/components/bubble/bubble7") as Promise<{ default: ComponentType }>,
};
