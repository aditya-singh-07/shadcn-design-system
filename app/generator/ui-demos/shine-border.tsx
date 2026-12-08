"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/shine-border/shineborder1";

export default function Demo() {
  return (
    <UiDemoShell title="Shine Border" importPath="@/components/ui/shine-border">
      <Example />
    </UiDemoShell>
  );
}
