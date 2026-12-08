// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "image-cropper1": () => import("@/examples/components/image-cropper/image-cropper1") as Promise<{ default: ComponentType }>,
  "image-cropper10": () => import("@/examples/components/image-cropper/image-cropper10") as Promise<{ default: ComponentType }>,
  "image-cropper2": () => import("@/examples/components/image-cropper/image-cropper2") as Promise<{ default: ComponentType }>,
  "image-cropper3": () => import("@/examples/components/image-cropper/image-cropper3") as Promise<{ default: ComponentType }>,
  "image-cropper4": () => import("@/examples/components/image-cropper/image-cropper4") as Promise<{ default: ComponentType }>,
  "image-cropper5": () => import("@/examples/components/image-cropper/image-cropper5") as Promise<{ default: ComponentType }>,
  "image-cropper6": () => import("@/examples/components/image-cropper/image-cropper6") as Promise<{ default: ComponentType }>,
  "image-cropper7": () => import("@/examples/components/image-cropper/image-cropper7") as Promise<{ default: ComponentType }>,
  "image-cropper8": () => import("@/examples/components/image-cropper/image-cropper8") as Promise<{ default: ComponentType }>,
  "image-cropper9": () => import("@/examples/components/image-cropper/image-cropper9") as Promise<{ default: ComponentType }>,
};
