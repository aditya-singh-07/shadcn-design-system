"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/map/map1";

export default function Demo() {
  return (
    <UiDemoShell title="Map" importPath="@/components/ui/map">
      <Example />
    </UiDemoShell>
  );
}
