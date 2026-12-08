// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "video-player1": () => import("@/examples/components/video-player/video-player1") as Promise<{ default: ComponentType }>,
  "video-player10": () => import("@/examples/components/video-player/video-player10") as Promise<{ default: ComponentType }>,
  "video-player11": () => import("@/examples/components/video-player/video-player11") as Promise<{ default: ComponentType }>,
  "video-player2": () => import("@/examples/components/video-player/video-player2") as Promise<{ default: ComponentType }>,
  "video-player3": () => import("@/examples/components/video-player/video-player3") as Promise<{ default: ComponentType }>,
  "video-player4": () => import("@/examples/components/video-player/video-player4") as Promise<{ default: ComponentType }>,
  "video-player5": () => import("@/examples/components/video-player/video-player5") as Promise<{ default: ComponentType }>,
  "video-player6": () => import("@/examples/components/video-player/video-player6") as Promise<{ default: ComponentType }>,
  "video-player7": () => import("@/examples/components/video-player/video-player7") as Promise<{ default: ComponentType }>,
  "video-player8": () => import("@/examples/components/video-player/video-player8") as Promise<{ default: ComponentType }>,
  "video-player9": () => import("@/examples/components/video-player/video-player9") as Promise<{ default: ComponentType }>,
};
