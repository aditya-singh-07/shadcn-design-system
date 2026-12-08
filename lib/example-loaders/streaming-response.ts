// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "streaming-response1": () => import("@/examples/components/streaming-response/streaming-response1") as Promise<{ default: ComponentType }>,
  "streaming-response2": () => import("@/examples/components/streaming-response/streaming-response2") as Promise<{ default: ComponentType }>,
  "streaming-response3": () => import("@/examples/components/streaming-response/streaming-response3") as Promise<{ default: ComponentType }>,
  "streaming-response4": () => import("@/examples/components/streaming-response/streaming-response4") as Promise<{ default: ComponentType }>,
  "streaming-response5": () => import("@/examples/components/streaming-response/streaming-response5") as Promise<{ default: ComponentType }>,
  "streaming-response6": () => import("@/examples/components/streaming-response/streaming-response6") as Promise<{ default: ComponentType }>,
  "streaming-response7": () => import("@/examples/components/streaming-response/streaming-response7") as Promise<{ default: ComponentType }>,
  "streaming-response8": () => import("@/examples/components/streaming-response/streaming-response8") as Promise<{ default: ComponentType }>,
};
