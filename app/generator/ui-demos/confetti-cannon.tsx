"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/confetti/confetti1";

export default function Demo() {
  return (
    <UiDemoShell title="Confetti Cannon" importPath="@/components/ui/confetti-cannon">
      <Example />
    </UiDemoShell>
  );
}
