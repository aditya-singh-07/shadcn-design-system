// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "rich-text-editor1": () => import("@/examples/components/rich-text-editor/rich-text-editor1") as Promise<{ default: ComponentType }>,
  "rich-text-editor10": () => import("@/examples/components/rich-text-editor/rich-text-editor10") as Promise<{ default: ComponentType }>,
  "rich-text-editor11": () => import("@/examples/components/rich-text-editor/rich-text-editor11") as Promise<{ default: ComponentType }>,
  "rich-text-editor12": () => import("@/examples/components/rich-text-editor/rich-text-editor12") as Promise<{ default: ComponentType }>,
  "rich-text-editor2": () => import("@/examples/components/rich-text-editor/rich-text-editor2") as Promise<{ default: ComponentType }>,
  "rich-text-editor3": () => import("@/examples/components/rich-text-editor/rich-text-editor3") as Promise<{ default: ComponentType }>,
  "rich-text-editor4": () => import("@/examples/components/rich-text-editor/rich-text-editor4") as Promise<{ default: ComponentType }>,
  "rich-text-editor5": () => import("@/examples/components/rich-text-editor/rich-text-editor5") as Promise<{ default: ComponentType }>,
  "rich-text-editor6": () => import("@/examples/components/rich-text-editor/rich-text-editor6") as Promise<{ default: ComponentType }>,
  "rich-text-editor7": () => import("@/examples/components/rich-text-editor/rich-text-editor7") as Promise<{ default: ComponentType }>,
  "rich-text-editor8": () => import("@/examples/components/rich-text-editor/rich-text-editor8") as Promise<{ default: ComponentType }>,
  "rich-text-editor9": () => import("@/examples/components/rich-text-editor/rich-text-editor9") as Promise<{ default: ComponentType }>,
};
