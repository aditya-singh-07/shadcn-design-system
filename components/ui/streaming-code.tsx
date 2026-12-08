"use client";

// Title: Streaming Code
// Description: A code block for AI chat and agent UIs that stays readable while the agent is still writing, built on Code Block.
import { useEffect, useRef } from "react";
import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { CheckIcon, FileCodeIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockHeader,
  CodeBlockTitle,
  useCodeBlockConfig,
  type CodeBlockProps,
} from "@/components/ui/code-block";
import { Spinner } from "@/components/ui/spinner";

export type StreamingCodeProps = Omit<
  CodeBlockProps,
  "maxLines" | "expanded" | "defaultExpanded" | "onExpandedChange"
> & {
  /** Lines shown before the body scrolls. */
  visibleLines?: number;
};

function StreamingCode({
  streaming = false,
  showLineNumbers = true,
  visibleLines = 12,
  className,
  children,
  ...props
}: StreamingCodeProps) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const followRef = useRef(true);
  const streamedRef = useRef(streaming);

  useEffect(() => {
    if (!streaming) return;
    streamedRef.current = true;
    followRef.current = true;
  }, [streaming]);

  /* Follows content size rather than CodeBlock's own stick-to-bottom alone:
     CodeBlock highlights a deferred copy of the source, so the last line
     renders after `streaming` is already false and stayed below the fold,
     and a smooth scroll still in flight could read as the reader leaving
     the bottom. Only explicit reader input stops following here. */
  useEffect(() => {
    const body = bodyRef.current;
    const content = body?.firstElementChild;
    if (!body || !content) return;
    const observer = new ResizeObserver(() => {
      if (streamedRef.current && followRef.current) {
        body.scrollTop = body.scrollHeight;
      }
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  const stopFollowing = () => {
    followRef.current = false;
  };

  return (
    <CodeBlock
      data-slot="streaming-code"
      data-status={streaming ? "streaming" : "complete"}
      aria-busy={streaming || undefined}
      streaming={streaming}
      showLineNumbers={showLineNumbers}
      className={cn(
        "w-full overflow-hidden [--code-block-radius:var(--radius-xl)]",
        className,
      )}
      {...props}
    >
      {children}
      {/* Smooth scrolling also applies to programmatic scrollTop, which is
          why it is motion-safe only. */}
      <div
        ref={bodyRef}
        data-slot="streaming-code-body"
        role={streaming ? "log" : undefined}
        aria-live={streaming ? "polite" : undefined}
        aria-busy={streaming || undefined}
        onScroll={(event) => {
          const body = event.currentTarget;
          if (body.scrollHeight - body.scrollTop - body.clientHeight < 24) {
            followRef.current = true;
          }
        }}
        onWheel={(event) => {
          if (event.deltaY < 0) stopFollowing();
        }}
        onTouchStart={stopFollowing}
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) stopFollowing();
        }}
        onKeyDown={(event) => {
          if (["ArrowUp", "PageUp", "Home"].includes(event.key)) {
            stopFollowing();
          }
        }}
        className="max-h-(--streaming-code-max-height) overflow-auto [scrollbar-width:thin] motion-safe:scroll-smooth"
        style={
          {
            "--streaming-code-max-height": `calc(${visibleLines} * var(--code-block-line-height) + 2 * var(--code-block-padding))`,
          } as CSSProperties
        }
      >
        <CodeBlockContent />
      </div>
    </CodeBlock>
  );
}

function StreamingCodeHeader({
  className,
  ...props
}: ComponentProps<typeof CodeBlockHeader>) {
  return (
    <CodeBlockHeader
      className={cn("bg-muted/40 min-h-10 gap-2 pr-2", className)}
      {...props}
    />
  );
}

function StreamingCodeTitle({
  icon,
  className,
  children,
  ...props
}: ComponentProps<"div"> & { icon?: ReactNode }) {
  return (
    <div
      data-slot="streaming-code-title"
      className={cn(
        "text-muted-foreground flex min-w-0 items-center gap-2 [&_svg]:size-3.5 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    >
      {icon ?? <FileCodeIcon aria-hidden="true" />}
      <CodeBlockTitle className="text-foreground">{children}</CodeBlockTitle>
    </div>
  );
}

export type StreamingCodeStatusProps = ComponentProps<typeof Badge> & {
  labels?: { streaming?: string; complete?: string };
};

function StreamingCodeStatus({
  labels,
  className,
  ...props
}: StreamingCodeStatusProps) {
  const { streaming } = useCodeBlockConfig("StreamingCodeStatus");

  return (
    <Badge
      variant="outline"
      data-slot="streaming-code-status"
      data-status={streaming ? "streaming" : "complete"}
      className={cn(
        "text-muted-foreground bg-background ml-auto h-6 gap-1.5 rounded-full px-2.5 font-normal",
        !streaming && "border-success/20 bg-success/10 text-success",
        className,
      )}
      {...props}
    >
      {streaming ? (
        <Spinner
          role={undefined}
          aria-label={undefined}
          aria-hidden="true"
          data-icon="inline-start"
          className="motion-reduce:animate-none"
        />
      ) : (
        <CheckIcon aria-hidden="true" data-icon="inline-start" />
      )}
      {streaming
        ? (labels?.streaming ?? "Writing")
        : (labels?.complete ?? "Ready")}
    </Badge>
  );
}

/** Renders only once the code is complete, so an agent's actions never act on half a file. */
function StreamingCodeActions({ className, ...props }: ComponentProps<"div">) {
  const { streaming } = useCodeBlockConfig("StreamingCodeActions");
  if (streaming) return null;

  return (
    <div
      data-slot="streaming-code-actions"
      className={cn(
        "animate-in fade-in-0 border-border order-last flex min-h-12 items-center gap-2 border-t px-3 py-2 text-sm motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  );
}

export {
  StreamingCode,
  StreamingCodeActions,
  StreamingCodeHeader,
  StreamingCodeStatus,
  StreamingCodeTitle,
};
