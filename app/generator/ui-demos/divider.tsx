"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/divider/divider1";

export default function Demo() {
  return (
    <UiDemoShell title="Divider" importPath="@/components/ui/divider">
      <Example />
    </UiDemoShell>
  );
}
