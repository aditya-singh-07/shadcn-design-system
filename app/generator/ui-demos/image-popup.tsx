"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/image-popup/image-popup1";

export default function Demo() {
  return (
    <UiDemoShell title="Image Popup" importPath="@/components/ui/image-popup">
      <Example />
    </UiDemoShell>
  );
}
