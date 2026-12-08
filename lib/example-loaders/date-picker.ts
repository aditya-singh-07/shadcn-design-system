// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "date-picker1": () => import("@/examples/components/date-picker/date-picker1") as Promise<{ default: ComponentType }>,
  "date-picker10": () => import("@/examples/components/date-picker/date-picker10") as Promise<{ default: ComponentType }>,
  "date-picker11": () => import("@/examples/components/date-picker/date-picker11") as Promise<{ default: ComponentType }>,
  "date-picker12": () => import("@/examples/components/date-picker/date-picker12") as Promise<{ default: ComponentType }>,
  "date-picker13": () => import("@/examples/components/date-picker/date-picker13") as Promise<{ default: ComponentType }>,
  "date-picker14": () => import("@/examples/components/date-picker/date-picker14") as Promise<{ default: ComponentType }>,
  "date-picker15": () => import("@/examples/components/date-picker/date-picker15") as Promise<{ default: ComponentType }>,
  "date-picker2": () => import("@/examples/components/date-picker/date-picker2") as Promise<{ default: ComponentType }>,
  "date-picker3": () => import("@/examples/components/date-picker/date-picker3") as Promise<{ default: ComponentType }>,
  "date-picker4": () => import("@/examples/components/date-picker/date-picker4") as Promise<{ default: ComponentType }>,
  "date-picker5": () => import("@/examples/components/date-picker/date-picker5") as Promise<{ default: ComponentType }>,
  "date-picker6": () => import("@/examples/components/date-picker/date-picker6") as Promise<{ default: ComponentType }>,
  "date-picker7": () => import("@/examples/components/date-picker/date-picker7") as Promise<{ default: ComponentType }>,
  "date-picker8": () => import("@/examples/components/date-picker/date-picker8") as Promise<{ default: ComponentType }>,
  "date-picker9": () => import("@/examples/components/date-picker/date-picker9") as Promise<{ default: ComponentType }>,
};
