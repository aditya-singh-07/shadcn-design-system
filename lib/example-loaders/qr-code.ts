// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "qr-code1": () => import("@/examples/components/qr-code/qr-code1") as Promise<{ default: ComponentType }>,
  "qr-code10": () => import("@/examples/components/qr-code/qr-code10") as Promise<{ default: ComponentType }>,
  "qr-code11": () => import("@/examples/components/qr-code/qr-code11") as Promise<{ default: ComponentType }>,
  "qr-code2": () => import("@/examples/components/qr-code/qr-code2") as Promise<{ default: ComponentType }>,
  "qr-code3": () => import("@/examples/components/qr-code/qr-code3") as Promise<{ default: ComponentType }>,
  "qr-code4": () => import("@/examples/components/qr-code/qr-code4") as Promise<{ default: ComponentType }>,
  "qr-code5": () => import("@/examples/components/qr-code/qr-code5") as Promise<{ default: ComponentType }>,
  "qr-code6": () => import("@/examples/components/qr-code/qr-code6") as Promise<{ default: ComponentType }>,
  "qr-code7": () => import("@/examples/components/qr-code/qr-code7") as Promise<{ default: ComponentType }>,
  "qr-code8": () => import("@/examples/components/qr-code/qr-code8") as Promise<{ default: ComponentType }>,
  "qr-code9": () => import("@/examples/components/qr-code/qr-code9") as Promise<{ default: ComponentType }>,
};
