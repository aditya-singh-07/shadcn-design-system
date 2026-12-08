"use client";

import { UiDemoShell } from "@/app/generator/ui-demos/shell";
import Example from "@/examples/components/kanban/kanban-board3/kanban-board3";

export default function Demo() {
  return (
    <UiDemoShell title="Kanban" importPath="@/components/ui/kanban">
      <Example />
    </UiDemoShell>
  );
}
