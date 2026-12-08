"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/date-picker/date-picker1";

export default function Demo() {
  return (
    <UiDemoShell title="Date Picker" importPath="@/components/ui/date-picker">
      <Example />
    </UiDemoShell>
  );
}
