"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/banner/banner1";

export default function Demo() {
  return (
    <UiDemoShell title="Banner" importPath="@/components/ui/banner">
      <Example />
    </UiDemoShell>
  );
}
