"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/qr-code/qr-code1";

export default function Demo() {
  return (
    <UiDemoShell title="Qr Code" importPath="@/components/ui/qr-code">
      <Example />
    </UiDemoShell>
  );
}
