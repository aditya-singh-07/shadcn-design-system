"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/shimmer/shimmer1";

export default function Demo() {
  return (
    <UiDemoShell title="Shimmer" importPath="@/components/ui/shimmer">
      <Example />
    </UiDemoShell>
  );
}
