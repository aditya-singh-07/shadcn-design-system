"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/scroll-shadow/scroll-shadow1";

export default function Demo() {
  return (
    <UiDemoShell title="Scroll Shadow" importPath="@/components/ui/scroll-shadow">
      <Example />
    </UiDemoShell>
  );
}
