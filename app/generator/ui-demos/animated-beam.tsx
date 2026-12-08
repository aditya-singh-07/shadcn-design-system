"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/animated-beam/animatedbeam1";

export default function Demo() {
  return (
    <UiDemoShell title="Animated Beam" importPath="@/components/ui/animated-beam">
      <Example />
    </UiDemoShell>
  );
}
