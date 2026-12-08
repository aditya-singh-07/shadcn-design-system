// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "time-picker1": () => import("@/examples/components/time-picker/time-picker1") as Promise<{ default: ComponentType }>,
  "time-picker10": () => import("@/examples/components/time-picker/time-picker10") as Promise<{ default: ComponentType }>,
  "time-picker2": () => import("@/examples/components/time-picker/time-picker2") as Promise<{ default: ComponentType }>,
  "time-picker3": () => import("@/examples/components/time-picker/time-picker3") as Promise<{ default: ComponentType }>,
  "time-picker4": () => import("@/examples/components/time-picker/time-picker4") as Promise<{ default: ComponentType }>,
  "time-picker5": () => import("@/examples/components/time-picker/time-picker5") as Promise<{ default: ComponentType }>,
  "time-picker6": () => import("@/examples/components/time-picker/time-picker6") as Promise<{ default: ComponentType }>,
  "time-picker7": () => import("@/examples/components/time-picker/time-picker7") as Promise<{ default: ComponentType }>,
  "time-picker8": () => import("@/examples/components/time-picker/time-picker8") as Promise<{ default: ComponentType }>,
  "time-picker9": () => import("@/examples/components/time-picker/time-picker9") as Promise<{ default: ComponentType }>,
};
