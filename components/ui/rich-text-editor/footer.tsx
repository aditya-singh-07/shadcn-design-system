"use client";

import * as React from "react";
import { useEditorState } from "@tiptap/react";

import { useRichTextEditorContext } from "@/components/ui/rich-text-editor/context";
import { cn } from "@/lib/utils";

export interface WordCountInfo {
  words: number;
  characters: number;
  limit: number | null;
}

export interface RichTextEditorFooterProps extends React.ComponentProps<"div"> {
  showWordCount?: boolean;
  wordCountFormatter?: (info: WordCountInfo) => React.ReactNode;
  wordCountClassName?: string;
  sticky?: boolean;
  stickyOffset?: number | string;
}

interface CharacterCountStorage {
  words: () => number;
  characters: () => number;
}

export function Footer({
  showWordCount = false,
  wordCountFormatter,
  wordCountClassName,
  sticky = false,
  stickyOffset = 0,
  className,
  style,
  children,
  ...props
}: RichTextEditorFooterProps) {
  const { editor, variant, labels } = useRichTextEditorContext();

  const count = useEditorState({
    editor,
    selector: ({ editor: snapshot }): WordCountInfo | null => {
      const current = snapshot ?? editor;
      if (!showWordCount || !current || current.isDestroyed) return null;
      const storage = (current.storage as unknown as Record<string, unknown>)
        .characterCount as CharacterCountStorage | undefined;
      const extension = current.extensionManager.extensions.find(
        (e) => e.name === "characterCount",
      );
      return {
        words: storage?.words() ?? 0,
        characters: storage?.characters() ?? 0,
        limit: (extension?.options.limit as number | null | undefined) ?? null,
      };
    },
  });

  if (!showWordCount && !children) return null;

  return (
    <div
      data-slot="rich-text-editor-footer"
      className={cn(
        "flex min-h-9 flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground",
        variant === "default" && "px-2 pt-1",
        variant === "subtle" && "rounded-b-xl border-t bg-muted/40 px-3 py-1.5",
        variant === "compact" && "min-h-8 rounded-b-lg border-t bg-muted/40 px-2 py-1",
        sticky &&
          "sticky z-10 bg-[color-mix(in_oklch,var(--muted)_50%,var(--background))]",
        className,
      )}
      style={sticky ? { bottom: stickyOffset, ...style } : style}
      {...props}
    >
      {count ? (
        <span
          aria-live="polite"
          className={cn("flex items-center gap-1.5 tabular-nums", wordCountClassName)}
        >
          {wordCountFormatter ? (
            wordCountFormatter(count)
          ) : (
            <>
              <span>
                <span className="font-medium text-foreground">{count.words}</span>{" "}
                {labels.wordsLabel}
              </span>
              <span aria-hidden className="size-0.75 rounded-full bg-muted-foreground/50" />
              <span>
                <span className="font-medium text-foreground">{count.characters}</span>
                {count.limit ? ` / ${count.limit}` : null} {labels.charactersLabel}
              </span>
            </>
          )}
        </span>
      ) : null}
      {children}
    </div>
  );
}
