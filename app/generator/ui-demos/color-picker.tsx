"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/color-picker/color-picker1";

export default function Demo() {
  return (
    <UiDemoShell title="Color Picker" importPath="@/components/ui/color-picker">
      <Example />
    </UiDemoShell>
  );
}
