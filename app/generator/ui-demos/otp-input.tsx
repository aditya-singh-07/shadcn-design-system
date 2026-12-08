"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/input-otp/input-otp1";

export default function Demo() {
  return (
    <UiDemoShell title="Otp Input" importPath="@/components/ui/otp-input">
      <Example />
    </UiDemoShell>
  );
}
