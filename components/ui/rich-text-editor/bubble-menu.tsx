"use client";

import * as React from "react";
import { isTextSelection } from "@tiptap/core";
import type { Editor } from "@tiptap/react";
import { BubbleMenu as TiptapBubbleMenu } from "@tiptap/react/menus";

import { ColorControl } from "@/components/ui/rich-text-editor/color-control";
import { useRichTextEditorContext } from "@/components/ui/rich-text-editor/context";
import {
  BoldControl,
  CodeControl,
  ItalicControl,
  StrikethroughControl,
  UnderlineControl,
} from "@/components/ui/rich-text-editor/controls";
import { LinkControl } from "@/components/ui/rich-text-editor/link-control";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

function shouldShow({ editor }: { editor: Editor }) {
  const { selection } = editor.state;
  return (
    editor.isEditable &&
    !selection.empty &&
    isTextSelection(selection) &&
    !editor.isActive("codeBlock")
  );
}

export function BubbleMenu({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  const { editor } = useRichTextEditorContext();
  if (!editor) return null;

  return (
    <TiptapBubbleMenu
      editor={editor}
      shouldShow={shouldShow}
      options={{ placement: "top", offset: 8 }}
      className="z-40"
    >
      <div
        data-slot="rich-text-editor-bubble-menu"
        className={cn(
          "flex items-center gap-0.5 rounded-lg border bg-popover p-1 text-popover-foreground shadow-md",
          className,
        )}
      >
        {children ?? (
          <>
            <BoldControl />
            <ItalicControl />
            <UnderlineControl />
            <StrikethroughControl />
            <CodeControl />
            <Separator orientation="vertical" className="mx-0.5 h-5 self-center" />
            <LinkControl />
            <ColorControl />
          </>
        )}
      </div>
    </TiptapBubbleMenu>
  );
}
