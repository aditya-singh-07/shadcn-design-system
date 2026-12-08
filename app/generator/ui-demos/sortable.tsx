"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/sortable/sortable1";

export default function Demo() {
  return (
    <UiDemoShell title="Sortable" importPath="@/components/ui/sortable">
      <Example />
    </UiDemoShell>
  );
}
