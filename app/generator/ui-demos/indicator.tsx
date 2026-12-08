"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/indicator/indicator1";

export default function Demo() {
  return (
    <UiDemoShell title="Indicator" importPath="@/components/ui/indicator">
      <Example />
    </UiDemoShell>
  );
}
