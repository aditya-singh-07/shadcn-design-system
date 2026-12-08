// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "input-otp1": () => import("@/examples/components/input-otp/input-otp1") as Promise<{ default: ComponentType }>,
  "input-otp10": () => import("@/examples/components/input-otp/input-otp10") as Promise<{ default: ComponentType }>,
  "input-otp11": () => import("@/examples/components/input-otp/input-otp11") as Promise<{ default: ComponentType }>,
  "input-otp12": () => import("@/examples/components/input-otp/input-otp12") as Promise<{ default: ComponentType }>,
  "input-otp13": () => import("@/examples/components/input-otp/input-otp13") as Promise<{ default: ComponentType }>,
  "input-otp14": () => import("@/examples/components/input-otp/input-otp14") as Promise<{ default: ComponentType }>,
  "input-otp15": () => import("@/examples/components/input-otp/input-otp15") as Promise<{ default: ComponentType }>,
  "input-otp2": () => import("@/examples/components/input-otp/input-otp2") as Promise<{ default: ComponentType }>,
  "input-otp3": () => import("@/examples/components/input-otp/input-otp3") as Promise<{ default: ComponentType }>,
  "input-otp4": () => import("@/examples/components/input-otp/input-otp4") as Promise<{ default: ComponentType }>,
  "input-otp5": () => import("@/examples/components/input-otp/input-otp5") as Promise<{ default: ComponentType }>,
  "input-otp6": () => import("@/examples/components/input-otp/input-otp6") as Promise<{ default: ComponentType }>,
  "input-otp7": () => import("@/examples/components/input-otp/input-otp7") as Promise<{ default: ComponentType }>,
  "input-otp8": () => import("@/examples/components/input-otp/input-otp8") as Promise<{ default: ComponentType }>,
  "input-otp9": () => import("@/examples/components/input-otp/input-otp9") as Promise<{ default: ComponentType }>,
};
