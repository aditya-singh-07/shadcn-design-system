// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "kanban-board3/kanban-board3": () => import("@/examples/components/kanban/kanban-board3/kanban-board3") as Promise<{ default: ComponentType }>,
  "kanban-board4/kanban-board4": () => import("@/examples/components/kanban/kanban-board4/kanban-board4") as Promise<{ default: ComponentType }>,
  "kanban-board5/kanban-board5": () => import("@/examples/components/kanban/kanban-board5/kanban-board5") as Promise<{ default: ComponentType }>,
  "kanban-board6/kanban-board6": () => import("@/examples/components/kanban/kanban-board6/kanban-board6") as Promise<{ default: ComponentType }>,
};
