"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/marquee/marquee1";

export default function Demo() {
  return (
    <UiDemoShell title="Marquee" importPath="@/components/ui/marquee">
      <Example />
    </UiDemoShell>
  );
}
