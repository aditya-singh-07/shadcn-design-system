"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/ripple/ripple1";

export default function Demo() {
  return (
    <UiDemoShell title="Ripple" importPath="@/components/ui/ripple">
      <Example />
    </UiDemoShell>
  );
}
