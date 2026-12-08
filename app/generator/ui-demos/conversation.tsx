"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/prompt-input/prompt-input10";

export default function Demo() {
  return (
    <UiDemoShell title="Conversation" importPath="@/components/ui/conversation">
      <Example />
    </UiDemoShell>
  );
}
