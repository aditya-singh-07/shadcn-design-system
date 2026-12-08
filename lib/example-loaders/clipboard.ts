// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "clipboard1": () => import("@/examples/components/clipboard/clipboard1") as Promise<{ default: ComponentType }>,
  "clipboard10": () => import("@/examples/components/clipboard/clipboard10") as Promise<{ default: ComponentType }>,
  "clipboard11": () => import("@/examples/components/clipboard/clipboard11") as Promise<{ default: ComponentType }>,
  "clipboard12": () => import("@/examples/components/clipboard/clipboard12") as Promise<{ default: ComponentType }>,
  "clipboard13": () => import("@/examples/components/clipboard/clipboard13") as Promise<{ default: ComponentType }>,
  "clipboard2": () => import("@/examples/components/clipboard/clipboard2") as Promise<{ default: ComponentType }>,
  "clipboard3": () => import("@/examples/components/clipboard/clipboard3") as Promise<{ default: ComponentType }>,
  "clipboard4": () => import("@/examples/components/clipboard/clipboard4") as Promise<{ default: ComponentType }>,
  "clipboard5": () => import("@/examples/components/clipboard/clipboard5") as Promise<{ default: ComponentType }>,
  "clipboard6": () => import("@/examples/components/clipboard/clipboard6") as Promise<{ default: ComponentType }>,
  "clipboard7": () => import("@/examples/components/clipboard/clipboard7") as Promise<{ default: ComponentType }>,
  "clipboard8": () => import("@/examples/components/clipboard/clipboard8") as Promise<{ default: ComponentType }>,
  "clipboard9": () => import("@/examples/components/clipboard/clipboard9") as Promise<{ default: ComponentType }>,
};
