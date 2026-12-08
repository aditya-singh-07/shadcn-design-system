// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "shimmer1": () => import("@/examples/components/shimmer/shimmer1") as Promise<{ default: ComponentType }>,
  "shimmer10": () => import("@/examples/components/shimmer/shimmer10") as Promise<{ default: ComponentType }>,
  "shimmer11": () => import("@/examples/components/shimmer/shimmer11") as Promise<{ default: ComponentType }>,
  "shimmer12": () => import("@/examples/components/shimmer/shimmer12") as Promise<{ default: ComponentType }>,
  "shimmer13": () => import("@/examples/components/shimmer/shimmer13") as Promise<{ default: ComponentType }>,
  "shimmer14": () => import("@/examples/components/shimmer/shimmer14") as Promise<{ default: ComponentType }>,
  "shimmer15": () => import("@/examples/components/shimmer/shimmer15") as Promise<{ default: ComponentType }>,
  "shimmer16": () => import("@/examples/components/shimmer/shimmer16") as Promise<{ default: ComponentType }>,
  "shimmer17": () => import("@/examples/components/shimmer/shimmer17") as Promise<{ default: ComponentType }>,
  "shimmer18": () => import("@/examples/components/shimmer/shimmer18") as Promise<{ default: ComponentType }>,
  "shimmer19": () => import("@/examples/components/shimmer/shimmer19") as Promise<{ default: ComponentType }>,
  "shimmer2": () => import("@/examples/components/shimmer/shimmer2") as Promise<{ default: ComponentType }>,
  "shimmer20": () => import("@/examples/components/shimmer/shimmer20") as Promise<{ default: ComponentType }>,
  "shimmer3": () => import("@/examples/components/shimmer/shimmer3") as Promise<{ default: ComponentType }>,
  "shimmer4": () => import("@/examples/components/shimmer/shimmer4") as Promise<{ default: ComponentType }>,
  "shimmer5": () => import("@/examples/components/shimmer/shimmer5") as Promise<{ default: ComponentType }>,
  "shimmer6": () => import("@/examples/components/shimmer/shimmer6") as Promise<{ default: ComponentType }>,
  "shimmer7": () => import("@/examples/components/shimmer/shimmer7") as Promise<{ default: ComponentType }>,
  "shimmer8": () => import("@/examples/components/shimmer/shimmer8") as Promise<{ default: ComponentType }>,
  "shimmer9": () => import("@/examples/components/shimmer/shimmer9") as Promise<{ default: ComponentType }>,
};
