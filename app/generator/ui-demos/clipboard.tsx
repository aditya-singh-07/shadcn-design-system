"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/clipboard/clipboard1";

export default function Demo() {
  return (
    <UiDemoShell title="Clipboard" importPath="@/components/ui/clipboard">
      <Example />
    </UiDemoShell>
  );
}
