// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "indicator1": () => import("@/examples/components/indicator/indicator1") as Promise<{ default: ComponentType }>,
  "indicator10": () => import("@/examples/components/indicator/indicator10") as Promise<{ default: ComponentType }>,
  "indicator11": () => import("@/examples/components/indicator/indicator11") as Promise<{ default: ComponentType }>,
  "indicator12": () => import("@/examples/components/indicator/indicator12") as Promise<{ default: ComponentType }>,
  "indicator13": () => import("@/examples/components/indicator/indicator13") as Promise<{ default: ComponentType }>,
  "indicator14": () => import("@/examples/components/indicator/indicator14") as Promise<{ default: ComponentType }>,
  "indicator15": () => import("@/examples/components/indicator/indicator15") as Promise<{ default: ComponentType }>,
  "indicator16": () => import("@/examples/components/indicator/indicator16") as Promise<{ default: ComponentType }>,
  "indicator17": () => import("@/examples/components/indicator/indicator17") as Promise<{ default: ComponentType }>,
  "indicator18": () => import("@/examples/components/indicator/indicator18") as Promise<{ default: ComponentType }>,
  "indicator19": () => import("@/examples/components/indicator/indicator19") as Promise<{ default: ComponentType }>,
  "indicator2": () => import("@/examples/components/indicator/indicator2") as Promise<{ default: ComponentType }>,
  "indicator20": () => import("@/examples/components/indicator/indicator20") as Promise<{ default: ComponentType }>,
  "indicator21": () => import("@/examples/components/indicator/indicator21") as Promise<{ default: ComponentType }>,
  "indicator22": () => import("@/examples/components/indicator/indicator22") as Promise<{ default: ComponentType }>,
  "indicator23": () => import("@/examples/components/indicator/indicator23") as Promise<{ default: ComponentType }>,
  "indicator24": () => import("@/examples/components/indicator/indicator24") as Promise<{ default: ComponentType }>,
  "indicator3": () => import("@/examples/components/indicator/indicator3") as Promise<{ default: ComponentType }>,
  "indicator4": () => import("@/examples/components/indicator/indicator4") as Promise<{ default: ComponentType }>,
  "indicator5": () => import("@/examples/components/indicator/indicator5") as Promise<{ default: ComponentType }>,
  "indicator6": () => import("@/examples/components/indicator/indicator6") as Promise<{ default: ComponentType }>,
  "indicator7": () => import("@/examples/components/indicator/indicator7") as Promise<{ default: ComponentType }>,
  "indicator8": () => import("@/examples/components/indicator/indicator8") as Promise<{ default: ComponentType }>,
  "indicator9": () => import("@/examples/components/indicator/indicator9") as Promise<{ default: ComponentType }>,
};
