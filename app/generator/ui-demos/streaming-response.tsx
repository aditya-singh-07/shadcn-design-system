"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/streaming-response/streaming-response1";

export default function Demo() {
  return (
    <UiDemoShell title="Streaming Response" importPath="@/components/ui/streaming-response">
      <Example />
    </UiDemoShell>
  );
}
