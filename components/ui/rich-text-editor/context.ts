"use client";

import * as React from "react";
import type { Editor } from "@tiptap/react";

import type { RichTextEditorIcons } from "@/components/ui/rich-text-editor/icons";
import type { RichTextEditorLabels } from "@/components/ui/rich-text-editor/labels";

export type RichTextEditorVariant = "default" | "subtle" | "compact";

export interface RichTextEditorContextValue {
  editor: Editor | null;
  labels: RichTextEditorLabels;
  icons: RichTextEditorIcons;
  variant: RichTextEditorVariant;
  editable: boolean;
}

export const RichTextEditorContext =
  React.createContext<RichTextEditorContextValue | null>(null);

export function useRichTextEditorContext() {
  const context = React.useContext(RichTextEditorContext);
  if (!context) {
    throw new Error(
      "useRichTextEditorContext must be used within <RichTextEditor>",
    );
  }
  return context;
}
