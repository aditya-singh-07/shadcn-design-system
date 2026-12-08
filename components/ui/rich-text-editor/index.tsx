"use client";

import * as React from "react";
import type { Editor } from "@tiptap/react";

import { BubbleMenu } from "@/components/ui/rich-text-editor/bubble-menu";
import { ColorControl } from "@/components/ui/rich-text-editor/color-control";
import { Content } from "@/components/ui/rich-text-editor/content";
import {
  RichTextEditorContext,
  type RichTextEditorVariant,
} from "@/components/ui/rich-text-editor/context";
import {
  RichTextEditorControl,
  RichTextEditorTooltip,
} from "@/components/ui/rich-text-editor/control";
import * as controls from "@/components/ui/rich-text-editor/controls";
import { Footer } from "@/components/ui/rich-text-editor/footer";
import {
  DEFAULT_ICONS,
  type RichTextEditorIcons,
} from "@/components/ui/rich-text-editor/icons";
import {
  DEFAULT_LABELS,
  type RichTextEditorLabels,
} from "@/components/ui/rich-text-editor/labels";
import { LinkControl } from "@/components/ui/rich-text-editor/link-control";
import { ControlsGroup, Toolbar } from "@/components/ui/rich-text-editor/toolbar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface RichTextEditorProps extends React.ComponentProps<"div"> {
  editor: Editor | null;
  variant?: RichTextEditorVariant;
  editable?: boolean;
  labels?: Partial<RichTextEditorLabels>;
  icons?: Partial<RichTextEditorIcons>;
}

function RichTextEditorRoot({
  editor,
  variant = "default",
  editable = true,
  labels,
  icons,
  className,
  children,
  ...props
}: RichTextEditorProps) {
  const mergedLabels = React.useMemo(
    () => ({ ...DEFAULT_LABELS, ...labels }),
    [labels],
  );
  const mergedIcons = React.useMemo(
    () => ({ ...DEFAULT_ICONS, ...icons }),
    [icons],
  );

  React.useEffect(() => {
    if (editor && !editor.isDestroyed && editor.options.editable !== editable) {
      editor.setEditable(editable);
    }
  }, [editor, editable]);

  const value = React.useMemo(
    () => ({
      editor,
      editable,
      variant,
      labels: mergedLabels,
      icons: mergedIcons,
    }),
    [editor, editable, variant, mergedLabels, mergedIcons],
  );

  return (
    <RichTextEditorContext.Provider value={value}>
      <TooltipProvider delayDuration={300}>
        <div
          data-slot="rich-text-editor"
          data-variant={variant}
          data-readonly={!editable || undefined}
          className={cn(
            "relative w-full border bg-background text-foreground transition-[color,box-shadow] has-[.tiptap:focus-visible]:border-ring has-[.tiptap:focus-visible]:ring-3 has-[.tiptap:focus-visible]:ring-ring/20",
            variant === "default" && "rounded-xl bg-muted/50 p-1",
            variant === "subtle" && "rounded-xl",
            variant === "compact" && "rounded-lg",
            className,
          )}
          {...props}
        >
          {children}
        </div>
      </TooltipProvider>
    </RichTextEditorContext.Provider>
  );
}

export const RichTextEditor = Object.assign(RichTextEditorRoot, {
  Toolbar,
  ControlsGroup,
  Content,
  Footer,
  BubbleMenu,
  Control: RichTextEditorControl,
  Tooltip: RichTextEditorTooltip,
  Bold: controls.BoldControl,
  Italic: controls.ItalicControl,
  Underline: controls.UnderlineControl,
  Strikethrough: controls.StrikethroughControl,
  Code: controls.CodeControl,
  CodeBlock: controls.CodeBlockControl,
  Highlight: controls.HighlightControl,
  Subscript: controls.SubscriptControl,
  Superscript: controls.SuperscriptControl,
  ClearFormatting: controls.ClearFormattingControl,
  H1: controls.H1Control,
  H2: controls.H2Control,
  H3: controls.H3Control,
  H4: controls.H4Control,
  H5: controls.H5Control,
  H6: controls.H6Control,
  BulletList: controls.BulletListControl,
  OrderedList: controls.OrderedListControl,
  Blockquote: controls.BlockquoteControl,
  Hr: controls.HrControl,
  AlignLeft: controls.AlignLeftControl,
  AlignCenter: controls.AlignCenterControl,
  AlignRight: controls.AlignRightControl,
  AlignJustify: controls.AlignJustifyControl,
  Link: LinkControl,
  Unlink: controls.UnlinkControl,
  Color: ColorControl,
  Undo: controls.UndoControl,
  Redo: controls.RedoControl,
});

export { useRichTextEditorContext } from "@/components/ui/rich-text-editor/context";
export type { RichTextEditorVariant } from "@/components/ui/rich-text-editor/context";
export { DEFAULT_ICONS, type RichTextEditorIcons } from "@/components/ui/rich-text-editor/icons";
export { DEFAULT_LABELS, type RichTextEditorLabels } from "@/components/ui/rich-text-editor/labels";
export { richTextProseClassName } from "@/components/ui/rich-text-editor/content";
export { Link } from "@/components/ui/rich-text-editor/link";
export { TEXT_COLORS, type RichTextEditorColor } from "@/components/ui/rich-text-editor/color-control";
export type { WordCountInfo, RichTextEditorFooterProps } from "@/components/ui/rich-text-editor/footer";
export type { RichTextEditorToolbarProps } from "@/components/ui/rich-text-editor/toolbar";
