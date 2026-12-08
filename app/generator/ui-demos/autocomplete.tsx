"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/autocomplete/autocomplete1";

export default function Demo() {
  return (
    <UiDemoShell title="Autocomplete" importPath="@/components/ui/autocomplete">
      <Example />
    </UiDemoShell>
  );
}
