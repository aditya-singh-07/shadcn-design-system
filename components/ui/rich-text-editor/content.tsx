"use client";

import * as React from "react";
import { EditorContent } from "@tiptap/react";

import { useRichTextEditorContext } from "@/components/ui/rich-text-editor/context";
import { cn } from "@/lib/utils";

export const richTextProseClassName = cn(
  "prose max-w-none text-sm text-foreground",
  "[--tw-prose-body:var(--color-foreground)] [--tw-prose-bold:var(--color-foreground)] [--tw-prose-bullets:var(--color-muted-foreground)] [--tw-prose-code:var(--color-foreground)] [--tw-prose-counters:var(--color-muted-foreground)] [--tw-prose-headings:var(--color-foreground)] [--tw-prose-hr:var(--color-border)] [--tw-prose-links:var(--color-foreground)] [--tw-prose-pre-bg:var(--color-muted)] [--tw-prose-pre-code:var(--color-foreground)] [--tw-prose-quote-borders:var(--color-border)] [--tw-prose-quotes:var(--color-foreground)]",
  "prose-headings:font-semibold prose-headings:tracking-tight prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg prose-h4:text-base prose-h5:text-sm prose-h6:text-sm prose-h6:text-muted-foreground",
  "prose-p:my-2 prose-a:font-medium prose-a:underline-offset-4 prose-blockquote:font-normal prose-blockquote:not-italic [&_blockquote_p]:before:content-none [&_blockquote_p]:after:content-none prose-li:my-0.5 prose-hr:my-4",
  "prose-code:rounded-md prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:font-mono prose-code:text-[0.85em] prose-code:font-normal prose-code:before:content-none prose-code:after:content-none prose-pre:rounded-lg prose-pre:border prose-pre:text-[0.85em]",
  "[&_mark]:rounded-sm [&_mark]:bg-warning/30 [&_mark]:px-0.5 [&_mark]:text-inherit",
);

export function Content({ className }: { className?: string }) {
  const { editor, variant } = useRichTextEditorContext();

  return (
    <EditorContent
      editor={editor}
      data-slot="rich-text-editor-content"
      className={cn(
        richTextProseClassName,
        "[&_.tiptap]:min-h-32 [&_.tiptap]:outline-none [&_.tiptap>*:first-child]:mt-0 [&_.tiptap>*:last-child]:mb-0",
        "[&_p.is-editor-empty:first-child]:before:pointer-events-none [&_p.is-editor-empty:first-child]:before:float-left [&_p.is-editor-empty:first-child]:before:h-0 [&_p.is-editor-empty:first-child]:before:text-muted-foreground [&_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]",
        variant === "default" &&
          "rounded-lg border bg-background shadow-xs [&_.tiptap]:px-4 [&_.tiptap]:py-3",
        variant === "subtle" && "[&_.tiptap]:px-4 [&_.tiptap]:py-3",
        variant === "compact" && "[&_.tiptap]:min-h-20 [&_.tiptap]:px-3 [&_.tiptap]:py-2",
        className,
      )}
    />
  );
}
