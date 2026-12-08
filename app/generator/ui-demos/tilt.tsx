"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/tilt/tilt1";

export default function Demo() {
  return (
    <UiDemoShell title="Tilt" importPath="@/components/ui/tilt">
      <Example />
    </UiDemoShell>
  );
}
