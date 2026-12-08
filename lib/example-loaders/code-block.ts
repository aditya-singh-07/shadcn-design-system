// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "code-block1": () => import("@/examples/components/code-block/code-block1") as Promise<{ default: ComponentType }>,
  "code-block10": () => import("@/examples/components/code-block/code-block10") as Promise<{ default: ComponentType }>,
  "code-block11": () => import("@/examples/components/code-block/code-block11") as Promise<{ default: ComponentType }>,
  "code-block12": () => import("@/examples/components/code-block/code-block12") as Promise<{ default: ComponentType }>,
  "code-block13": () => import("@/examples/components/code-block/code-block13") as Promise<{ default: ComponentType }>,
  "code-block14": () => import("@/examples/components/code-block/code-block14") as Promise<{ default: ComponentType }>,
  "code-block15": () => import("@/examples/components/code-block/code-block15") as Promise<{ default: ComponentType }>,
  "code-block16": () => import("@/examples/components/code-block/code-block16") as Promise<{ default: ComponentType }>,
  "code-block17": () => import("@/examples/components/code-block/code-block17") as Promise<{ default: ComponentType }>,
  "code-block18": () => import("@/examples/components/code-block/code-block18") as Promise<{ default: ComponentType }>,
  "code-block2": () => import("@/examples/components/code-block/code-block2") as Promise<{ default: ComponentType }>,
  "code-block3": () => import("@/examples/components/code-block/code-block3") as Promise<{ default: ComponentType }>,
  "code-block4": () => import("@/examples/components/code-block/code-block4") as Promise<{ default: ComponentType }>,
  "code-block5": () => import("@/examples/components/code-block/code-block5") as Promise<{ default: ComponentType }>,
  "code-block6": () => import("@/examples/components/code-block/code-block6") as Promise<{ default: ComponentType }>,
  "code-block7": () => import("@/examples/components/code-block/code-block7") as Promise<{ default: ComponentType }>,
  "code-block8": () => import("@/examples/components/code-block/code-block8") as Promise<{ default: ComponentType }>,
  "code-block9": () => import("@/examples/components/code-block/code-block9") as Promise<{ default: ComponentType }>,
};
