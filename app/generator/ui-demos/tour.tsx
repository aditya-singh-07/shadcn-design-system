"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/tour/tour1";

export default function Demo() {
  return (
    <UiDemoShell title="Tour" importPath="@/components/ui/tour">
      <Example />
    </UiDemoShell>
  );
}
