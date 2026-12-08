"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/timeline/timeline1";

export default function Demo() {
  return (
    <UiDemoShell title="Timeline" importPath="@/components/ui/timeline">
      <Example />
    </UiDemoShell>
  );
}
