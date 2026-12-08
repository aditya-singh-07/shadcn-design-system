"use client";

import * as React from "react";
import type { Editor } from "@tiptap/react";
import { useEditorState } from "@tiptap/react";

import { useRichTextEditorContext } from "@/components/ui/rich-text-editor/context";
import type { RichTextEditorIcons } from "@/components/ui/rich-text-editor/icons";
import type { RichTextEditorLabels } from "@/components/ui/rich-text-editor/labels";
import { Toggle } from "@/components/ui/toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface RichTextEditorControlProps
  extends Omit<React.ComponentProps<typeof Toggle>, "pressed" | "size"> {
  active?: boolean;
  label?: string;
}

export function RichTextEditorTooltip({
  label,
  children,
}: {
  label?: string;
  children: React.ReactNode;
}) {
  if (!label) return children;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="top" sideOffset={6}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

export function RichTextEditorControl({
  active = false,
  label,
  className,
  onMouseDown,
  children,
  ...props
}: RichTextEditorControlProps) {
  const { variant } = useRichTextEditorContext();

  return (
    <RichTextEditorTooltip label={label}>
      <Toggle
        data-slot="rich-text-editor-control"
        size={variant === "compact" ? "sm" : "default"}
        pressed={active}
        aria-label={label}
        className={cn(
          "px-0 text-muted-foreground hover:text-foreground aria-pressed:text-foreground data-[state=on]:text-foreground",
          variant === "compact" ? "w-7" : "w-8",
          className,
        )}
        onMouseDown={(event) => {
          event.preventDefault();
          onMouseDown?.(event);
        }}
        {...props}
      >
        {children}
      </Toggle>
    </RichTextEditorTooltip>
  );
}

type CommandAttributes = Record<string, unknown> | string | undefined;
type CommandFn = (attributes?: CommandAttributes) => { run: () => boolean };
type CanFn = (attributes?: CommandAttributes) => boolean;

interface CreateControlOptions {
  label: keyof RichTextEditorLabels;
  icon: keyof RichTextEditorIcons;
  command: string;
  attributes?: CommandAttributes;
  isActive?: (editor: Editor) => boolean;
  checkCan?: boolean;
}

export function createControl({
  label,
  icon,
  command,
  attributes,
  isActive,
  checkCan = false,
}: CreateControlOptions) {
  function Control({
    className,
  }: {
    className?: string;
  }) {
    const { editor, labels, icons, editable } = useRichTextEditorContext();

    const state = useEditorState({
      editor,
      selector: ({ editor: snapshot }) => {
        const current = snapshot ?? editor;
        if (!current || current.isDestroyed) {
          return { active: false, disabled: true };
        }
        const available = command in current.extensionManager.commands;
        const can = checkCan
          ? (current.can() as unknown as Record<string, CanFn>)[command]?.(attributes)
          : available;
        return {
          active: isActive?.(current) ?? false,
          disabled: !editable || !available || !can,
        };
      },
    });

    return (
      <RichTextEditorControl
        label={labels[label]}
        active={state?.active}
        disabled={state?.disabled ?? true}
        className={className}
        onClick={() => {
          if (!editor || editor.isDestroyed) return;
          const chain = editor.chain().focus() as unknown as Record<
            string,
            CommandFn
          >;
          chain[command]?.(attributes).run();
        }}
      >
        {icons[icon]}
      </RichTextEditorControl>
    );
  }

  Control.displayName = `RichTextEditor.${command}`;
  return Control;
}
