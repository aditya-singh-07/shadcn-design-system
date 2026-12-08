"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/data-grid/data-grid1";

export default function Demo() {
  return (
    <UiDemoShell title="Data Grid" importPath="@/components/ui/data-grid">
      <Example />
    </UiDemoShell>
  );
}
