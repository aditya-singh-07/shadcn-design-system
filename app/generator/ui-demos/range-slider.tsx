"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/range-slider/range-slider1";

export default function Demo() {
  return (
    <UiDemoShell title="Range Slider" importPath="@/components/ui/range-slider">
      <Example />
    </UiDemoShell>
  );
}
