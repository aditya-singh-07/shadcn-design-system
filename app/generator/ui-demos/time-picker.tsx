"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/time-picker/time-picker1";

export default function Demo() {
  return (
    <UiDemoShell title="Time Picker" importPath="@/components/ui/time-picker">
      <Example />
    </UiDemoShell>
  );
}
