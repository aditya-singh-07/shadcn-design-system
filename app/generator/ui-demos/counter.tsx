"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/counter/counter1";

export default function Demo() {
  return (
    <UiDemoShell title="Counter" importPath="@/components/ui/counter">
      <Example />
    </UiDemoShell>
  );
}
