// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "task1": () => import("@/examples/components/task/task1") as Promise<{ default: ComponentType }>,
  "task2": () => import("@/examples/components/task/task2") as Promise<{ default: ComponentType }>,
  "task3": () => import("@/examples/components/task/task3") as Promise<{ default: ComponentType }>,
  "task4": () => import("@/examples/components/task/task4") as Promise<{ default: ComponentType }>,
  "task5": () => import("@/examples/components/task/task5") as Promise<{ default: ComponentType }>,
  "task6": () => import("@/examples/components/task/task6") as Promise<{ default: ComponentType }>,
  "task7": () => import("@/examples/components/task/task7") as Promise<{ default: ComponentType }>,
  "task8": () => import("@/examples/components/task/task8") as Promise<{ default: ComponentType }>,
};
