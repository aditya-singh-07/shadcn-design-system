// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "trace1": () => import("@/examples/components/trace/trace1") as Promise<{ default: ComponentType }>,
  "trace10": () => import("@/examples/components/trace/trace10") as Promise<{ default: ComponentType }>,
  "trace11": () => import("@/examples/components/trace/trace11") as Promise<{ default: ComponentType }>,
  "trace12": () => import("@/examples/components/trace/trace12") as Promise<{ default: ComponentType }>,
  "trace13": () => import("@/examples/components/trace/trace13") as Promise<{ default: ComponentType }>,
  "trace14": () => import("@/examples/components/trace/trace14") as Promise<{ default: ComponentType }>,
  "trace15": () => import("@/examples/components/trace/trace15") as Promise<{ default: ComponentType }>,
  "trace16": () => import("@/examples/components/trace/trace16") as Promise<{ default: ComponentType }>,
  "trace17": () => import("@/examples/components/trace/trace17") as Promise<{ default: ComponentType }>,
  "trace2": () => import("@/examples/components/trace/trace2") as Promise<{ default: ComponentType }>,
  "trace3": () => import("@/examples/components/trace/trace3") as Promise<{ default: ComponentType }>,
  "trace4": () => import("@/examples/components/trace/trace4") as Promise<{ default: ComponentType }>,
  "trace5": () => import("@/examples/components/trace/trace5") as Promise<{ default: ComponentType }>,
  "trace6": () => import("@/examples/components/trace/trace6") as Promise<{ default: ComponentType }>,
  "trace7": () => import("@/examples/components/trace/trace7") as Promise<{ default: ComponentType }>,
  "trace8": () => import("@/examples/components/trace/trace8") as Promise<{ default: ComponentType }>,
  "trace9": () => import("@/examples/components/trace/trace9") as Promise<{ default: ComponentType }>,
};
