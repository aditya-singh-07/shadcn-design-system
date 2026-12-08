"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/video-player/video-player1";

export default function Demo() {
  return (
    <UiDemoShell title="Video Player" importPath="@/components/ui/video-player">
      <Example />
    </UiDemoShell>
  );
}
