"use client";

import * as React from "react";
import { useEditorState } from "@tiptap/react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useRichTextEditorContext } from "@/components/ui/rich-text-editor/context";
import { RichTextEditorControl } from "@/components/ui/rich-text-editor/control";
import { cn } from "@/lib/utils";

export interface RichTextEditorColor {
  name: string;
  value: string;
  textClassName: string;
  highlightClassName: string;
}

export const TEXT_COLORS: RichTextEditorColor[] = [
  {
    name: "Muted",
    value: "var(--muted-foreground)",
    textClassName: "text-muted-foreground",
    highlightClassName: "bg-muted-foreground/20",
  },
  {
    name: "Red",
    value: "var(--destructive)",
    textClassName: "text-destructive",
    highlightClassName: "bg-destructive/20",
  },
  {
    name: "Amber",
    value: "var(--warning)",
    textClassName: "text-warning",
    highlightClassName: "bg-warning/20",
  },
  {
    name: "Green",
    value: "var(--success)",
    textClassName: "text-success",
    highlightClassName: "bg-success/20",
  },
];

const toHighlight = (value: string) =>
  `color-mix(in oklch, ${value} 22%, transparent)`;

function Swatch({
  label,
  active,
  onSelect,
  children,
}: {
  label: string;
  active: boolean;
  onSelect: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      aria-label={label}
      aria-pressed={active}
      title={label}
      className={cn(active && "border-ring ring-2 ring-ring/30")}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onSelect}
    >
      {children}
    </Button>
  );
}

export function ColorControl({
  className,
  colors = TEXT_COLORS,
}: {
  className?: string;
  colors?: RichTextEditorColor[];
}) {
  const { editor, labels, icons, editable } = useRichTextEditorContext();
  const [open, setOpen] = React.useState(false);

  const state = useEditorState({
    editor,
    selector: ({ editor: snapshot }) => {
      const current = snapshot ?? editor;
      return {
        color: (current?.getAttributes("textStyle").color as string) ?? null,
        highlight: (current?.getAttributes("highlight").color as string) ?? null,
        hasColor: Boolean(current?.extensionManager.extensions.some((e) => e.name === "color")),
        hasHighlight: Boolean(current?.schema.marks.highlight),
        disabled: !current || current.isDestroyed || !editable,
      };
    },
  });

  if (!state || (!state.hasColor && !state.hasHighlight)) return null;

  const activeColor = colors.find((color) => color.value === state.color);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <RichTextEditorControl
          label={labels.colorControlLabel}
          active={open}
          disabled={state.disabled}
          className={cn(activeColor?.textClassName, className)}
        >
          {icons.colorControlIcon}
        </RichTextEditorControl>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-auto gap-3 p-3"
        onOpenAutoFocus={(event: Event) => event.preventDefault()}
        onCloseAutoFocus={(event: Event) => event.preventDefault()}
      >
        {state.hasColor ? (
          <div className="flex flex-col gap-2">
            <p className="text-xs font-medium text-muted-foreground">
              {labels.textColorLabel}
            </p>
            <div className="flex gap-1.5">
              <Swatch
                label={labels.removeColorLabel}
                active={!state.color}
                onSelect={() => editor?.chain().focus().unsetColor().run()}
              >
                <span className="text-sm font-medium">A</span>
              </Swatch>
              {colors.map((color) => (
                <Swatch
                  key={color.name}
                  label={color.name}
                  active={state.color === color.value}
                  onSelect={() =>
                    editor?.chain().focus().setColor(color.value).run()
                  }
                >
                  <span className={cn("text-sm font-medium", color.textClassName)}>
                    A
                  </span>
                </Swatch>
              ))}
            </div>
          </div>
        ) : null}
        {state.hasHighlight ? (
          <div className="flex flex-col gap-2">
            <p className="text-xs font-medium text-muted-foreground">
              {labels.highlightColorLabel}
            </p>
            <div className="flex gap-1.5">
              <Swatch
                label={labels.removeColorLabel}
                active={!state.highlight}
                onSelect={() => editor?.chain().focus().unsetHighlight().run()}
              >
                <span className="size-4 rounded-sm border border-dashed" />
              </Swatch>
              {colors.map((color) => (
                <Swatch
                  key={color.name}
                  label={`${color.name} highlight`}
                  active={state.highlight === toHighlight(color.value)}
                  onSelect={() =>
                    editor
                      ?.chain()
                      .focus()
                      .setHighlight({ color: toHighlight(color.value) })
                      .run()
                  }
                >
                  <span className={cn("size-4 rounded-sm", color.highlightClassName)} />
                </Swatch>
              ))}
            </div>
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
