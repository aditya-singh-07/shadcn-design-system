"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/rating/rating1";

export default function Demo() {
  return (
    <UiDemoShell title="Rating" importPath="@/components/ui/rating">
      <Example />
    </UiDemoShell>
  );
}
