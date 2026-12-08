// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "socialbutton1": () => import("@/examples/components/social-button/socialbutton1") as Promise<{ default: ComponentType }>,
  "socialbutton10": () => import("@/examples/components/social-button/socialbutton10") as Promise<{ default: ComponentType }>,
  "socialbutton11": () => import("@/examples/components/social-button/socialbutton11") as Promise<{ default: ComponentType }>,
  "socialbutton12": () => import("@/examples/components/social-button/socialbutton12") as Promise<{ default: ComponentType }>,
  "socialbutton2": () => import("@/examples/components/social-button/socialbutton2") as Promise<{ default: ComponentType }>,
  "socialbutton3": () => import("@/examples/components/social-button/socialbutton3") as Promise<{ default: ComponentType }>,
  "socialbutton4": () => import("@/examples/components/social-button/socialbutton4") as Promise<{ default: ComponentType }>,
  "socialbutton5": () => import("@/examples/components/social-button/socialbutton5") as Promise<{ default: ComponentType }>,
  "socialbutton6": () => import("@/examples/components/social-button/socialbutton6") as Promise<{ default: ComponentType }>,
  "socialbutton7": () => import("@/examples/components/social-button/socialbutton7") as Promise<{ default: ComponentType }>,
  "socialbutton8": () => import("@/examples/components/social-button/socialbutton8") as Promise<{ default: ComponentType }>,
  "socialbutton9": () => import("@/examples/components/social-button/socialbutton9") as Promise<{ default: ComponentType }>,
};
