"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/mention/mention1";

export default function Demo() {
  return (
    <UiDemoShell title="Mention" importPath="@/components/ui/mention">
      <Example />
    </UiDemoShell>
  );
}
