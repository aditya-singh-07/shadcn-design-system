"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/password-input/password-input1";

export default function Demo() {
  return (
    <UiDemoShell title="Password Input" importPath="@/components/ui/password-input">
      <Example />
    </UiDemoShell>
  );
}
