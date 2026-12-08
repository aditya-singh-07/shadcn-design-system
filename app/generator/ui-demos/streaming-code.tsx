"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/streaming-code/streaming-code1";

export default function Demo() {
  return (
    <UiDemoShell title="Streaming Code" importPath="@/components/ui/streaming-code">
      <Example />
    </UiDemoShell>
  );
}
