"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/card/card13";

export default function Demo() {
  return (
    <UiDemoShell title="Star Rating" importPath="@/components/ui/star-rating">
      <Example />
    </UiDemoShell>
  );
}
