"use client";

import * as React from "react";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
  type ScrollAreaType,
} from "@ui-sdk/react/scroll-area";

import { cn } from "@/lib/utils";

type ScrollShadowOrientation = "vertical" | "horizontal" | "both";
type ScrollShadowVisibility =
  | "auto"
  | "always"
  | "never"
  | "top"
  | "bottom"
  | "start"
  | "end";
type ScrollShadowEdge = "top" | "bottom" | "start" | "end";

type ScrollShadowProps = Omit<
  React.ComponentProps<typeof ScrollArea>,
  "children" | "className" | "style" | "type"
> & {
  orientation?: ScrollShadowOrientation;
  size?: number | string;
  offset?: number;
  visibility?: ScrollShadowVisibility;
  hideScrollbar?: boolean;
  scrollbar?: ScrollAreaType;
  className?: string;
  viewportClassName?: string;
  contentClassName?: string;
  viewportProps?: Omit<
    React.ComponentProps<typeof ScrollAreaViewport>,
    "className" | "style" | "children"
  >;
  style?: React.CSSProperties;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  role?: React.AriaRole;
  children?: React.ReactNode;
};

const overflowVar: Record<ScrollShadowEdge, string> = {
  top: "--scroll-area-overflow-y-start",
  bottom: "--scroll-area-overflow-y-end",
  start: "--scroll-area-overflow-x-start",
  end: "--scroll-area-overflow-x-end",
};

function edgeFade(
  edge: ScrollShadowEdge,
  orientation: ScrollShadowOrientation,
  visibility: ScrollShadowVisibility
) {
  const vertical = edge === "top" || edge === "bottom";
  const axisOn =
    orientation === "both" || orientation === (vertical ? "vertical" : "horizontal");
  const edgeOn =
    visibility === "auto" || visibility === "always" || visibility === edge;
  if (!axisOn || !edgeOn) return "0px";
  if (visibility === "always") return "var(--scroll-shadow-size)";
  return `clamp(0px, var(${overflowVar[edge]}, 0px) - var(--scroll-shadow-offset) - 1px, var(--scroll-shadow-size))`;
}

const verticalMask =
  "linear-gradient(to bottom, transparent, #000 var(--scroll-shadow-top), #000 calc(100% - var(--scroll-shadow-bottom)), transparent)";
const horizontalMask =
  "linear-gradient(to right, transparent, #000 var(--scroll-shadow-left), #000 calc(100% - var(--scroll-shadow-right)), transparent)";

function ScrollShadow({
  orientation = "vertical",
  size = 40,
  offset = 0,
  visibility = "auto",
  hideScrollbar = false,
  scrollbar = "hover",
  className,
  viewportClassName,
  contentClassName,
  viewportProps,
  style,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  role,
  children,
  ...props
}: ScrollShadowProps) {
  const vertical = orientation !== "horizontal";
  const horizontal = orientation !== "vertical";
  const masks = [vertical && verticalMask, horizontal && horizontalMask].filter(
    Boolean
  ) as string[];

  const viewportStyle = {
    "--scroll-shadow-top": edgeFade("top", orientation, visibility),
    "--scroll-shadow-bottom": edgeFade("bottom", orientation, visibility),
    "--scroll-shadow-start": edgeFade("start", orientation, visibility),
    "--scroll-shadow-end": edgeFade("end", orientation, visibility),
    overflowX: horizontal ? "auto" : "hidden",
    overflowY: vertical ? "auto" : "hidden",
    maskImage: visibility === "never" ? undefined : masks.join(", "),
    maskComposite: masks.length > 1 ? "intersect" : undefined,
  } as React.CSSProperties;

  return (
    <ScrollArea
      data-orientation={orientation}
      data-visibility={visibility}
      type={scrollbar}
      className={cn(
        "relative flex min-h-0 flex-col overflow-hidden rounded-[inherit] has-[[data-slot=scroll-area-viewport]:focus-visible]:ring-[3px] has-[[data-slot=scroll-area-viewport]:focus-visible]:ring-ring/50",
        className
      )}
      style={
        {
          "--scroll-shadow-size": typeof size === "number" ? `${size}px` : size,
          "--scroll-shadow-offset": `${offset}px`,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <ScrollAreaViewport
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        role={role}
        {...viewportProps}
        className={cn(
          "size-full min-h-0 flex-1 rounded-[inherit] outline-none",
          "[--scroll-area-overflow-x-end:inherit] [--scroll-area-overflow-x-start:inherit] [--scroll-area-overflow-y-end:inherit] [--scroll-area-overflow-y-start:inherit]",
          "[--scroll-shadow-left:var(--scroll-shadow-start)] [--scroll-shadow-right:var(--scroll-shadow-end)] rtl:[--scroll-shadow-left:var(--scroll-shadow-end)] rtl:[--scroll-shadow-right:var(--scroll-shadow-start)]",
          hideScrollbar && "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          viewportClassName
        )}
        style={viewportStyle}
      >
        <ScrollAreaContent
          className={cn(horizontal && "w-max min-w-full", contentClassName)}
        >
          {children}
        </ScrollAreaContent>
      </ScrollAreaViewport>
      {!hideScrollbar && vertical && <ScrollShadowScrollbar orientation="vertical" />}
      {!hideScrollbar && horizontal && (
        <ScrollShadowScrollbar orientation="horizontal" />
      )}
      {!hideScrollbar && orientation === "both" && <ScrollAreaCorner />}
    </ScrollArea>
  );
}

function ScrollShadowScrollbar({
  orientation,
}: {
  orientation: "vertical" | "horizontal";
}) {
  return (
    <ScrollAreaScrollbar
      orientation={orientation}
      className={cn(
        "absolute flex touch-none p-px opacity-0 transition-opacity duration-150 select-none data-visible:opacity-100 motion-reduce:transition-none",
        orientation === "vertical"
          ? "inset-y-0 end-0 w-2.5 border-s border-s-transparent"
          : "inset-x-0 bottom-0 h-2.5 flex-col border-t border-t-transparent"
      )}
    >
      <ScrollAreaThumb className="relative flex-1 rounded-full bg-border" />
    </ScrollAreaScrollbar>
  );
}

export { ScrollShadow };
export type { ScrollShadowOrientation, ScrollShadowProps, ScrollShadowVisibility };
