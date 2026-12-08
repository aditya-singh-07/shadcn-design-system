"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/prompt-input/prompt-input10";

export default function Demo() {
  return (
    <UiDemoShell title="Attachments" importPath="@/components/ui/attachments">
      <Example />
    </UiDemoShell>
  );
}
