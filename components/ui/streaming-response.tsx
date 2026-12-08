"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  CircleAlertIcon,
  CopyIcon,
  ExternalLinkIcon,
  RotateCcwIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarGroup } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Toggle } from "@/components/ui/toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export type StreamingResponseStatus = "streaming" | "complete" | "error";

export type StreamingResponseFeedback = "helpful" | "not-helpful" | null;

export type StreamingResponseSource = {
  title: string;
  url: string;
  /** Replaces the initial shown in the source avatar. */
  icon?: ReactNode;
};

export type StreamingResponseLabels = {
  copy?: string;
  copied?: string;
  retry?: string;
  helpful?: string;
  notHelpful?: string;
  source?: string;
  sources?: string;
  error?: string;
};

export type StreamingResponseProps = Omit<ComponentProps<"div">, "onCopy"> & {
  status?: StreamingResponseStatus;
  /** Text written to the clipboard. Defaults to the rendered text. */
  copyText?: string;
  /** Replaces the built in clipboard write. */
  onCopy?: () => void | Promise<void>;
  onRetry?: () => void;
  feedback?: StreamingResponseFeedback;
  defaultFeedback?: StreamingResponseFeedback;
  onFeedbackChange?: (feedback: StreamingResponseFeedback) => void;
  sources?: StreamingResponseSource[];
  sourcesOpen?: boolean;
  defaultSourcesOpen?: boolean;
  onSourcesOpenChange?: (open: boolean) => void;
  showActions?: boolean;
  /** Announces new content politely to screen readers. */
  announce?: boolean;
  labels?: StreamingResponseLabels;
  contentClassName?: string;
  actionsClassName?: string;
};

const defaultLabels = {
  copy: "Copy",
  copied: "Copied",
  retry: "Retry",
  helpful: "Helpful",
  notHelpful: "Not helpful",
  source: "source",
  sources: "sources",
  error: "Something went wrong.",
} satisfies Required<StreamingResponseLabels>;

function getDomain(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function SourceAvatar({
  source,
  className,
}: {
  source: StreamingResponseSource;
  className?: string;
}) {
  return (
    <Avatar size="sm" className={cn("size-5", className)}>
      <AvatarFallback className="bg-muted text-foreground text-[0.625rem] font-medium uppercase [&_svg]:size-3">
        {source.icon ?? getDomain(source.url).charAt(0)}
      </AvatarFallback>
    </Avatar>
  );
}

function ActionTooltip({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

function StreamingResponse({
  status = "complete",
  copyText,
  onCopy,
  onRetry,
  feedback: feedbackProp,
  defaultFeedback = null,
  onFeedbackChange,
  sources,
  sourcesOpen,
  defaultSourcesOpen,
  onSourcesOpenChange,
  showActions = true,
  announce = true,
  labels: labelsProp,
  className,
  contentClassName,
  actionsClassName,
  children,
  ...props
}: StreamingResponseProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  const streaming = status === "streaming";
  const contentRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [feedbackState, setFeedbackState] =
    useState<StreamingResponseFeedback>(defaultFeedback);
  const feedback = feedbackProp !== undefined ? feedbackProp : feedbackState;

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(id);
  }, [copied]);

  const handleCopy = useCallback(async () => {
    try {
      if (onCopy) {
        await onCopy();
      } else {
        await navigator.clipboard.writeText(
          copyText ?? contentRef.current?.innerText ?? "",
        );
      }
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }, [copyText, onCopy]);

  const toggleFeedback = (value: Exclude<StreamingResponseFeedback, null>) => {
    const next = feedback === value ? null : value;
    if (feedbackProp === undefined) setFeedbackState(next);
    onFeedbackChange?.(next);
  };

  const hasSources = !!sources?.length;
  const sourcesLabel = `${sources?.length ?? 0} ${
    sources?.length === 1 ? labels.source : labels.sources
  }`;

  return (
    <div
      data-slot="streaming-response"
      data-state={status}
      aria-busy={streaming || undefined}
      className={cn("flex w-full min-w-0 flex-col gap-2", className)}
      {...props}
    >
      <div
        ref={contentRef}
        data-slot="streaming-response-content"
        aria-live={announce ? "polite" : "off"}
        className={cn(
          "text-foreground min-w-0 text-sm leading-6 wrap-break-word",
          "[&>*+*]:mt-3 [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-4",
          "[&_:is(p,li)>code]:bg-muted [&_:is(p,li)>code]:rounded-md [&_:is(p,li)>code]:px-1.5 [&_:is(p,li)>code]:py-0.5 [&_:is(p,li)>code]:font-mono [&_:is(p,li)>code]:text-[0.8125rem]",
          "[&>ol]:list-decimal [&>ol]:pl-5 [&>ul]:list-disc [&>ul]:pl-5 [&_li+li]:mt-1 [&_li]:pl-1",
          "[&>pre]:bg-muted/50 [&>pre]:overflow-x-auto [&>pre]:rounded-lg [&>pre]:border [&>pre]:p-3 [&>pre]:font-mono [&>pre]:text-xs [&>pre]:leading-5",
          contentClassName,
        )}
      >
        {children}
      </div>
      {showActions && !streaming ? (
        <Collapsible
          open={sourcesOpen}
          defaultOpen={defaultSourcesOpen}
          onOpenChange={onSourcesOpenChange}
          data-slot="streaming-response-actions"
          className={cn(
            "animate-in fade-in-0 flex flex-col gap-2 duration-300 motion-safe:slide-in-from-bottom-1",
            actionsClassName,
          )}
        >
          <div className="text-muted-foreground -ml-1.5 flex min-h-7 flex-wrap items-center gap-0.5">
            {status === "error" ? (
              <p className="text-destructive mr-1.5 ml-1.5 flex items-center gap-1.5 text-xs">
                <CircleAlertIcon aria-hidden="true" className="size-3.5" />
                {labels.error}
              </p>
            ) : null}
            <ActionTooltip label={copied ? labels.copied : labels.copy}>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={copied ? labels.copied : labels.copy}
                data-slot="streaming-response-copy"
                onClick={handleCopy}
              >
                {copied ? (
                  <CheckIcon aria-hidden="true" />
                ) : (
                  <CopyIcon aria-hidden="true" />
                )}
              </Button>
            </ActionTooltip>
            {onRetry ? (
              <ActionTooltip label={labels.retry}>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={labels.retry}
                  data-slot="streaming-response-retry"
                  onClick={onRetry}
                >
                  <RotateCcwIcon aria-hidden="true" />
                </Button>
              </ActionTooltip>
            ) : null}
            {status === "complete" ? (
              <>
                <ActionTooltip label={labels.helpful}>
                  <Toggle
                    size="sm"
                    aria-label={labels.helpful}
                    pressed={feedback === "helpful"}
                    onPressedChange={() => toggleFeedback("helpful")}
                    className="aria-pressed:text-foreground w-7 px-0"
                  >
                    <ThumbsUpIcon aria-hidden="true" />
                  </Toggle>
                </ActionTooltip>
                <ActionTooltip label={labels.notHelpful}>
                  <Toggle
                    size="sm"
                    aria-label={labels.notHelpful}
                    pressed={feedback === "not-helpful"}
                    onPressedChange={() => toggleFeedback("not-helpful")}
                    className="aria-pressed:text-foreground w-7 px-0"
                  >
                    <ThumbsDownIcon aria-hidden="true" />
                  </Toggle>
                </ActionTooltip>
              </>
            ) : null}
            {hasSources ? (
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  data-slot="streaming-response-sources-trigger"
                  className="group/sources ml-auto gap-1.5 rounded-full pr-2 pl-1.5"
                >
                  <AvatarGroup aria-hidden="true" className="-space-x-1.5">
                    {sources.slice(0, 3).map((source) => (
                      <SourceAvatar key={source.url} source={source} />
                    ))}
                  </AvatarGroup>
                  {sourcesLabel}
                  <ChevronDownIcon
                    aria-hidden="true"
                    className="transition-transform duration-200 group-data-[state=open]/sources:rotate-180 motion-reduce:transition-none"
                  />
                </Button>
              </CollapsibleTrigger>
            ) : null}
          </div>
          {hasSources ? (
            <CollapsibleContent className="data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down overflow-hidden motion-reduce:animate-none">
              <ol
                data-slot="streaming-response-sources"
                className="flex flex-col gap-1 rounded-xl border p-1"
              >
                {sources.map((source, index) => (
                  <li key={source.url}>
                    <Item asChild size="xs" className="rounded-lg">
                      <a href={source.url} target="_blank" rel="noopener noreferrer">
                        <ItemMedia>
                          <SourceAvatar source={source} className="size-6" />
                        </ItemMedia>
                        <ItemContent className="min-w-0">
                          <ItemTitle className="w-full truncate">
                            {source.title}
                          </ItemTitle>
                          <ItemDescription className="truncate text-xs">
                            {getDomain(source.url)}
                          </ItemDescription>
                        </ItemContent>
                        <ItemActions className="text-muted-foreground gap-2 text-xs tabular-nums">
                          {index + 1}
                          <ExternalLinkIcon
                            aria-hidden="true"
                            className="size-3.5"
                          />
                        </ItemActions>
                      </a>
                    </Item>
                  </li>
                ))}
              </ol>
            </CollapsibleContent>
          ) : null}
        </Collapsible>
      ) : null}
    </div>
  );
}

export { StreamingResponse };
