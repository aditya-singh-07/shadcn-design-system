"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/image-cropper/image-cropper1";

export default function Demo() {
  return (
    <UiDemoShell title="Image Cropper" importPath="@/components/ui/image-cropper">
      <Example />
    </UiDemoShell>
  );
}
