// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "input-group1": () => import("@/examples/components/input-group/input-group1") as Promise<{ default: ComponentType }>,
  "input-group10": () => import("@/examples/components/input-group/input-group10") as Promise<{ default: ComponentType }>,
  "input-group2": () => import("@/examples/components/input-group/input-group2") as Promise<{ default: ComponentType }>,
  "input-group3": () => import("@/examples/components/input-group/input-group3") as Promise<{ default: ComponentType }>,
  "input-group4": () => import("@/examples/components/input-group/input-group4") as Promise<{ default: ComponentType }>,
  "input-group5": () => import("@/examples/components/input-group/input-group5") as Promise<{ default: ComponentType }>,
  "input-group6": () => import("@/examples/components/input-group/input-group6") as Promise<{ default: ComponentType }>,
  "input-group7": () => import("@/examples/components/input-group/input-group7") as Promise<{ default: ComponentType }>,
  "input-group8": () => import("@/examples/components/input-group/input-group8") as Promise<{ default: ComponentType }>,
  "input-group9": () => import("@/examples/components/input-group/input-group9") as Promise<{ default: ComponentType }>,
};
