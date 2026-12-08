"use client";

import * as React from "react";
import {
  Resizable,
  ResizableHandle as ResizableHandlePrimitive,
  ResizablePanel as ResizablePanelPrimitive,
  createResizableController,
  resizableStorageKey,
} from "@ui-sdk/react/resizable";
import type {
  ResizableController,
  ResizableLayoutChangeDetails,
  ResizableLayoutCommitDetails,
  ResizableSize,
  ResizableStorage,
} from "@ui-sdk/react/resizable";
import { GripVerticalIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type WithClassName<T> = Omit<T, "className"> & { className?: string };

function ResizableGroup({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof Resizable>>) {
  return (
    <Resizable
      className={cn(
        "flex size-full contain-inline-size data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    />
  );
}

function ResizablePane({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ResizablePanelPrimitive>>) {
  return (
    <ResizablePanelPrimitive
      className={cn("min-h-0 min-w-0 overflow-hidden", className)}
      {...props}
    />
  );
}

type ResizableDividerVariant = "line" | "grip" | "pill";

function ResizableDivider({
  variant = "line",
  className,
  children,
  ...props
}: Omit<
  WithClassName<React.ComponentProps<typeof ResizableHandlePrimitive>>,
  "children"
> & {
  variant?: ResizableDividerVariant;
  children?: React.ReactNode;
}) {
  return (
    <ResizableHandlePrimitive
      data-variant={variant}
      className={cn(
        "group/divider bg-border focus-visible:ring-ring/50 relative z-10 flex w-px shrink-0 items-center justify-center transition-colors outline-none focus-visible:ring-3",
        "data-hovering:bg-ring data-dragging:bg-primary data-disabled:bg-border data-disabled:cursor-default",
        "data-[orientation=vertical]:h-px data-[orientation=vertical]:w-full",
        className,
      )}
      {...props}
    >
      {variant === "grip" && (
        <div className="bg-background text-muted-foreground group-data-dragging/divider:text-foreground flex h-5 w-3.5 shrink-0 items-center justify-center rounded-sm border shadow-xs group-data-[orientation=vertical]/divider:rotate-90">
          <GripVerticalIcon className="size-3" aria-hidden="true" />
        </div>
      )}
      {variant === "pill" && (
        <div className="bg-muted-foreground/50 ring-background group-data-hovering/divider:bg-ring group-data-dragging/divider:bg-primary h-8 w-1.5 shrink-0 rounded-full ring-2 transition-[height,background-color] duration-200 group-data-hovering/divider:h-11 group-data-dragging/divider:h-14 group-data-[orientation=vertical]/divider:rotate-90" />
      )}
      {children}
    </ResizableHandlePrimitive>
  );
}

export {
  ResizableGroup,
  ResizablePane,
  ResizableDivider,
  createResizableController,
  resizableStorageKey,
};
export type {
  ResizableController,
  ResizableDividerVariant,
  ResizableLayoutChangeDetails,
  ResizableLayoutCommitDetails,
  ResizableSize,
  ResizableStorage,
};
