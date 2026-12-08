"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/tree/tree1";

export default function Demo() {
  return (
    <UiDemoShell title="Tree" importPath="@/components/ui/tree">
      <Example />
    </UiDemoShell>
  );
}
