// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "divider1": () => import("@/examples/components/divider/divider1") as Promise<{ default: ComponentType }>,
  "divider10": () => import("@/examples/components/divider/divider10") as Promise<{ default: ComponentType }>,
  "divider11": () => import("@/examples/components/divider/divider11") as Promise<{ default: ComponentType }>,
  "divider12": () => import("@/examples/components/divider/divider12") as Promise<{ default: ComponentType }>,
  "divider13": () => import("@/examples/components/divider/divider13") as Promise<{ default: ComponentType }>,
  "divider14": () => import("@/examples/components/divider/divider14") as Promise<{ default: ComponentType }>,
  "divider15": () => import("@/examples/components/divider/divider15") as Promise<{ default: ComponentType }>,
  "divider16": () => import("@/examples/components/divider/divider16") as Promise<{ default: ComponentType }>,
  "divider17": () => import("@/examples/components/divider/divider17") as Promise<{ default: ComponentType }>,
  "divider18": () => import("@/examples/components/divider/divider18") as Promise<{ default: ComponentType }>,
  "divider19": () => import("@/examples/components/divider/divider19") as Promise<{ default: ComponentType }>,
  "divider2": () => import("@/examples/components/divider/divider2") as Promise<{ default: ComponentType }>,
  "divider3": () => import("@/examples/components/divider/divider3") as Promise<{ default: ComponentType }>,
  "divider4": () => import("@/examples/components/divider/divider4") as Promise<{ default: ComponentType }>,
  "divider5": () => import("@/examples/components/divider/divider5") as Promise<{ default: ComponentType }>,
  "divider6": () => import("@/examples/components/divider/divider6") as Promise<{ default: ComponentType }>,
  "divider7": () => import("@/examples/components/divider/divider7") as Promise<{ default: ComponentType }>,
  "divider8": () => import("@/examples/components/divider/divider8") as Promise<{ default: ComponentType }>,
  "divider9": () => import("@/examples/components/divider/divider9") as Promise<{ default: ComponentType }>,
};
