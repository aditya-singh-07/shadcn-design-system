// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "rating1": () => import("@/examples/components/rating/rating1") as Promise<{ default: ComponentType }>,
  "rating10": () => import("@/examples/components/rating/rating10") as Promise<{ default: ComponentType }>,
  "rating11": () => import("@/examples/components/rating/rating11") as Promise<{ default: ComponentType }>,
  "rating12": () => import("@/examples/components/rating/rating12") as Promise<{ default: ComponentType }>,
  "rating13": () => import("@/examples/components/rating/rating13") as Promise<{ default: ComponentType }>,
  "rating14": () => import("@/examples/components/rating/rating14") as Promise<{ default: ComponentType }>,
  "rating15": () => import("@/examples/components/rating/rating15") as Promise<{ default: ComponentType }>,
  "rating16": () => import("@/examples/components/rating/rating16") as Promise<{ default: ComponentType }>,
  "rating17": () => import("@/examples/components/rating/rating17") as Promise<{ default: ComponentType }>,
  "rating18": () => import("@/examples/components/rating/rating18") as Promise<{ default: ComponentType }>,
  "rating2": () => import("@/examples/components/rating/rating2") as Promise<{ default: ComponentType }>,
  "rating3": () => import("@/examples/components/rating/rating3") as Promise<{ default: ComponentType }>,
  "rating4": () => import("@/examples/components/rating/rating4") as Promise<{ default: ComponentType }>,
  "rating5": () => import("@/examples/components/rating/rating5") as Promise<{ default: ComponentType }>,
  "rating6": () => import("@/examples/components/rating/rating6") as Promise<{ default: ComponentType }>,
  "rating7": () => import("@/examples/components/rating/rating7") as Promise<{ default: ComponentType }>,
  "rating8": () => import("@/examples/components/rating/rating8") as Promise<{ default: ComponentType }>,
  "rating9": () => import("@/examples/components/rating/rating9") as Promise<{ default: ComponentType }>,
};
