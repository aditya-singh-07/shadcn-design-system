// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "streaming-code1": () => import("@/examples/components/streaming-code/streaming-code1") as Promise<{ default: ComponentType }>,
  "streaming-code2": () => import("@/examples/components/streaming-code/streaming-code2") as Promise<{ default: ComponentType }>,
  "streaming-code3": () => import("@/examples/components/streaming-code/streaming-code3") as Promise<{ default: ComponentType }>,
  "streaming-code4": () => import("@/examples/components/streaming-code/streaming-code4") as Promise<{ default: ComponentType }>,
  "streaming-code5": () => import("@/examples/components/streaming-code/streaming-code5") as Promise<{ default: ComponentType }>,
  "streaming-code6": () => import("@/examples/components/streaming-code/streaming-code6") as Promise<{ default: ComponentType }>,
  "streaming-code7": () => import("@/examples/components/streaming-code/streaming-code7") as Promise<{ default: ComponentType }>,
  "streaming-code8": () => import("@/examples/components/streaming-code/streaming-code8") as Promise<{ default: ComponentType }>,
};
