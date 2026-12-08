// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "image-popup1": () => import("@/examples/components/image-popup/image-popup1") as Promise<{ default: ComponentType }>,
  "image-popup2": () => import("@/examples/components/image-popup/image-popup2") as Promise<{ default: ComponentType }>,
  "image-popup3": () => import("@/examples/components/image-popup/image-popup3") as Promise<{ default: ComponentType }>,
  "image-popup4": () => import("@/examples/components/image-popup/image-popup4") as Promise<{ default: ComponentType }>,
};
