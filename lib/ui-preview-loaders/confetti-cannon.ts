// Generated — run: node scripts/generate-ui-catalog.mjs
import type { ComponentType } from "react";

export const loader = () =>
  import("@/app/generator/ui-demos/confetti-cannon") as Promise<{
    default: ComponentType<Record<string, unknown>>;
  }>;
