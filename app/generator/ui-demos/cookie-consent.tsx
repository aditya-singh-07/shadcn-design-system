"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/cookie-consent/cookie-consent1";

export default function Demo() {
  return (
    <UiDemoShell title="Cookie Consent" importPath="@/components/ui/cookie-consent">
      <Example />
    </UiDemoShell>
  );
}
