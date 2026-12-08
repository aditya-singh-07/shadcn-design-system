"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/resizable/resizable1";

export default function Demo() {
  return (
    <UiDemoShell title="Resizable Panels" importPath="@/components/ui/resizable-panels">
      <Example />
    </UiDemoShell>
  );
}
