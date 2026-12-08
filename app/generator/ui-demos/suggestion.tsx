"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/prompt-input/prompt-input8";

export default function Demo() {
  return (
    <UiDemoShell title="Suggestion" importPath="@/components/ui/suggestion">
      <Example />
    </UiDemoShell>
  );
}
