"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/repeater/repeater1";

export default function Demo() {
  return (
    <UiDemoShell title="Repeater" importPath="@/components/ui/repeater">
      <Example />
    </UiDemoShell>
  );
}
