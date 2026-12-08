"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/mask-input/mask-input1";

export default function Demo() {
  return (
    <UiDemoShell title="Mask Input" importPath="@/components/ui/mask-input">
      <Example />
    </UiDemoShell>
  );
}
