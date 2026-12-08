"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/prompt-input/prompt-input1";

export default function Demo() {
  return (
    <UiDemoShell title="Prompt Input" importPath="@/components/ui/prompt-input">
      <Example />
    </UiDemoShell>
  );
}
