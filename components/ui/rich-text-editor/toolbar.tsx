"use client";

import * as React from "react";

import { useRichTextEditorContext } from "@/components/ui/rich-text-editor/context";
import { cn } from "@/lib/utils";

export interface RichTextEditorToolbarProps extends React.ComponentProps<"div"> {
  sticky?: boolean;
  stickyOffset?: number | string;
}

export function Toolbar({
  sticky = false,
  stickyOffset = 0,
  className,
  style,
  ...props
}: RichTextEditorToolbarProps) {
  const { variant, editable } = useRichTextEditorContext();
  if (!editable) return null;

  return (
    <div
      role="toolbar"
      aria-orientation="horizontal"
      data-slot="rich-text-editor-toolbar"
      data-sticky={sticky || undefined}
      className={cn(
        "flex flex-wrap items-center gap-1",
        variant === "default" && "px-0.5 pb-1",
        variant === "subtle" && "rounded-t-xl border-b bg-muted/40 px-1.5 py-1",
        variant === "compact" && "rounded-t-lg border-b bg-muted/40 px-1 py-0.5",
        sticky &&
          "sticky z-10 bg-[color-mix(in_oklch,var(--muted)_50%,var(--background))]",
        sticky && variant === "default" && "-mx-1 -mt-1 rounded-t-xl px-1.5 pt-1",
        className,
      )}
      style={sticky ? { top: stickyOffset, ...style } : style}
      {...props}
    />
  );
}

export function ControlsGroup({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      role="group"
      data-slot="rich-text-editor-controls-group"
      className={cn(
        "flex items-center gap-0.5 empty:hidden not-first:border-l not-first:pl-1",
        className,
      )}
      {...props}
    />
  );
}
