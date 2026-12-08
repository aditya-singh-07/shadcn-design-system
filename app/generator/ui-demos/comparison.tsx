"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/comparison/comparison1";

export default function Demo() {
  return (
    <UiDemoShell title="Comparison" importPath="@/components/ui/comparison">
      <Example />
    </UiDemoShell>
  );
}
