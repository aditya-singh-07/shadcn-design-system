"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/masonry/masonry1";

export default function Demo() {
  return (
    <UiDemoShell title="Masonry" importPath="@/components/ui/masonry">
      <Example />
    </UiDemoShell>
  );
}
