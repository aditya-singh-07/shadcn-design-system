"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/social-button/socialbutton1";

export default function Demo() {
  return (
    <UiDemoShell title="Social Button" importPath="@/components/ui/social-button">
      <Example />
    </UiDemoShell>
  );
}
