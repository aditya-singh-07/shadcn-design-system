// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "scroll-shadow1": () => import("@/examples/components/scroll-shadow/scroll-shadow1") as Promise<{ default: ComponentType }>,
  "scroll-shadow10": () => import("@/examples/components/scroll-shadow/scroll-shadow10") as Promise<{ default: ComponentType }>,
  "scroll-shadow11": () => import("@/examples/components/scroll-shadow/scroll-shadow11") as Promise<{ default: ComponentType }>,
  "scroll-shadow12": () => import("@/examples/components/scroll-shadow/scroll-shadow12") as Promise<{ default: ComponentType }>,
  "scroll-shadow13": () => import("@/examples/components/scroll-shadow/scroll-shadow13") as Promise<{ default: ComponentType }>,
  "scroll-shadow14": () => import("@/examples/components/scroll-shadow/scroll-shadow14") as Promise<{ default: ComponentType }>,
  "scroll-shadow15": () => import("@/examples/components/scroll-shadow/scroll-shadow15") as Promise<{ default: ComponentType }>,
  "scroll-shadow16": () => import("@/examples/components/scroll-shadow/scroll-shadow16") as Promise<{ default: ComponentType }>,
  "scroll-shadow2": () => import("@/examples/components/scroll-shadow/scroll-shadow2") as Promise<{ default: ComponentType }>,
  "scroll-shadow3": () => import("@/examples/components/scroll-shadow/scroll-shadow3") as Promise<{ default: ComponentType }>,
  "scroll-shadow4": () => import("@/examples/components/scroll-shadow/scroll-shadow4") as Promise<{ default: ComponentType }>,
  "scroll-shadow5": () => import("@/examples/components/scroll-shadow/scroll-shadow5") as Promise<{ default: ComponentType }>,
  "scroll-shadow6": () => import("@/examples/components/scroll-shadow/scroll-shadow6") as Promise<{ default: ComponentType }>,
  "scroll-shadow7": () => import("@/examples/components/scroll-shadow/scroll-shadow7") as Promise<{ default: ComponentType }>,
  "scroll-shadow8": () => import("@/examples/components/scroll-shadow/scroll-shadow8") as Promise<{ default: ComponentType }>,
  "scroll-shadow9": () => import("@/examples/components/scroll-shadow/scroll-shadow9") as Promise<{ default: ComponentType }>,
};
