"use client";

import * as React from "react";
import {
  Timeline as TimelinePrimitive,
  TimelineConnector as TimelineConnectorPrimitive,
  TimelineDescription as TimelineDescriptionPrimitive,
  TimelineItem as TimelineItemPrimitive,
  TimelineMarker as TimelineMarkerPrimitive,
  TimelineTime as TimelineTimePrimitive,
  TimelineTitle as TimelineTitlePrimitive,
  createTimelineController,
  type TimelineStatus,
} from "@ui-sdk/react/timeline";

import { cn } from "@/lib/utils";

type WithClassName<T> = Omit<T, "className"> & { className?: string };

function Timeline({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof TimelinePrimitive>>) {
  return (
    <TimelinePrimitive
      className={cn("flex w-full flex-col data-horizontal:flex-row", className)}
      {...props}
    />
  );
}

function TimelineItem({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof TimelineItemPrimitive>>) {
  return (
    <TimelineItemPrimitive
      className={cn(
        "group/timeline-item relative flex flex-col gap-0.5 rounded-sm ps-9 pb-8 outline-none last:pb-0 data-last:pb-0",
        "focus-visible:outline-ring/50 focus-visible:outline-2 focus-visible:outline-offset-4",
        "data-horizontal:flex-1 data-horizontal:ps-0 data-horizontal:pe-6 data-horizontal:pt-9 data-horizontal:pb-0 data-horizontal:last:pe-0",
        className,
      )}
      {...props}
    />
  );
}

function TimelineMarker({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof TimelineMarkerPrimitive>>) {
  return (
    <TimelineMarkerPrimitive
      className={cn(
        "bg-background border-border text-muted-foreground absolute start-0 top-0 z-10 flex size-6 items-center justify-center rounded-full border-2 [&_svg:not([class*='size-'])]:size-3.5",
        "empty:after:bg-muted-foreground/50 empty:after:size-2 empty:after:rounded-full empty:after:content-['']",
        "data-complete:bg-primary data-complete:border-primary data-complete:text-primary-foreground data-complete:after:bg-primary-foreground",
        "data-current:border-primary data-current:text-primary data-current:ring-primary/15 data-current:ring-4 data-current:after:bg-primary",
        className,
      )}
      {...props}
    />
  );
}

function TimelineConnector({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof TimelineConnectorPrimitive>>) {
  return (
    <TimelineConnectorPrimitive
      className={cn(
        "bg-border absolute start-[calc(0.75rem-1px)] top-7 bottom-1 w-0.5 rounded-full",
        "group-last/timeline-item:hidden group-data-last/timeline-item:hidden",
        "data-complete:bg-primary",
        "data-horizontal:start-7 data-horizontal:end-1 data-horizontal:top-[calc(0.75rem-1px)] data-horizontal:bottom-auto data-horizontal:h-0.5 data-horizontal:w-auto",
        className,
      )}
      {...props}
    />
  );
}

function TimelineTitle({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof TimelineTitlePrimitive>>) {
  return (
    <TimelineTitlePrimitive
      className={cn(
        "text-foreground text-sm leading-6 font-medium data-upcoming:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

function TimelineTime({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof TimelineTimePrimitive>>) {
  return (
    <TimelineTimePrimitive
      className={cn("text-muted-foreground text-xs", className)}
      {...props}
    />
  );
}

function TimelineDescription({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof TimelineDescriptionPrimitive>>) {
  return (
    <TimelineDescriptionPrimitive
      className={cn("text-muted-foreground mt-1 text-sm", className)}
      {...props}
    />
  );
}

export {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
  createTimelineController,
};
export type { TimelineStatus };
