"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/number-input/number-input1";

export default function Demo() {
  return (
    <UiDemoShell title="Number Input" importPath="@/components/ui/number-input">
      <Example />
    </UiDemoShell>
  );
}
