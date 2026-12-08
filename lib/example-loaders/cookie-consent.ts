// Generated — run: node scripts/generate-example-registry.mjs
import type { ComponentType } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

export const loaders: Record<string, Loader> = {
  "cookie-consent1": () => import("@/examples/components/cookie-consent/cookie-consent1") as Promise<{ default: ComponentType }>,
  "cookie-consent2": () => import("@/examples/components/cookie-consent/cookie-consent2") as Promise<{ default: ComponentType }>,
  "cookie-consent3": () => import("@/examples/components/cookie-consent/cookie-consent3") as Promise<{ default: ComponentType }>,
  "cookie-consent4": () => import("@/examples/components/cookie-consent/cookie-consent4") as Promise<{ default: ComponentType }>,
  "cookie-consent5": () => import("@/examples/components/cookie-consent/cookie-consent5") as Promise<{ default: ComponentType }>,
  "cookie-consent6": () => import("@/examples/components/cookie-consent/cookie-consent6") as Promise<{ default: ComponentType }>,
  "cookie-consent7": () => import("@/examples/components/cookie-consent/cookie-consent7") as Promise<{ default: ComponentType }>,
  "cookie-consent8": () => import("@/examples/components/cookie-consent/cookie-consent8") as Promise<{ default: ComponentType }>,
};
