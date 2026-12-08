"use client";

import * as React from "react";
import {
  announce,
  createChange,
  css,
  definePrimitive,
  elements,
  prepareAnnouncements,
  type ChangeDetails,
} from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";

import { cn } from "@/lib/utils";

type MarqueeSide = "left" | "right" | "top" | "bottom";
type MarqueeEdgeSize = "sm" | "default" | "lg";

type MarqueeOptions = {
  side?: MarqueeSide;
  speed?: number;
  delay?: number;
  loopCount?: number;
  gap?: string | number;
  autoFill?: boolean;
  pauseOnHover?: boolean;
  pauseOnKeyboard?: boolean;
  reverse?: boolean;
  paused?: boolean;
  defaultPaused?: boolean;
  onPausedChange?: (paused: boolean, details: ChangeDetails<"press">) => void;
};

type MarqueeState = {
  side: MarqueeSide;
  speed: number;
  delay: number;
  loopCount: number;
  gap: string;
  autoFill: boolean;
  pauseOnHover: boolean;
  pauseOnKeyboard: boolean;
  reverse: boolean;
  paused: boolean;
  rootSize: number;
  copySize: number;
  gapSize: number;
};

function fromOptions(options: MarqueeOptions) {
  return {
    side: options.side ?? "left",
    speed: Math.max(1, options.speed ?? 50),
    delay: options.delay ?? 0,
    loopCount: options.loopCount ?? 0,
    gap: typeof options.gap === "number" ? `${options.gap}px` : (options.gap ?? "1rem"),
    autoFill: options.autoFill ?? false,
    pauseOnHover: options.pauseOnHover ?? false,
    pauseOnKeyboard: options.pauseOnKeyboard ?? false,
    reverse: options.reverse ?? false,
  };
}

function isVertical(state: MarqueeState) {
  return state.side === "top" || state.side === "bottom";
}

function repeats(state: MarqueeState) {
  if (!state.autoFill || state.copySize <= 0) return 1;
  return Math.max(1, Math.ceil(state.rootSize / (state.copySize + state.gapSize)));
}

function duration(state: MarqueeState) {
  if (state.copySize <= 0) return (state.autoFill ? 1000 : 2000) / state.speed;
  return (repeats(state) * (state.copySize + state.gapSize)) / state.speed;
}

const marquee = definePrimitive({
  name: "marquee",
  options: {
    side: "string",
    speed: "number",
    delay: "number",
    loopCount: "number",
    gap: "value",
    autoFill: "boolean",
    pauseOnHover: "boolean",
    pauseOnKeyboard: "boolean",
    reverse: "boolean",
    paused: "boolean",
    defaultPaused: "boolean",
    onPausedChange: "callback",
  },
  controlled: ["paused"],
  state: (options: MarqueeOptions): MarqueeState => ({
    ...fromOptions(options),
    paused: options.paused ?? options.defaultPaused ?? false,
    rootSize: 0,
    copySize: 0,
    gapSize: 0,
  }),
  sync: (options) => ({
    ...fromOptions(options),
    ...(options.paused === undefined ? {} : { paused: options.paused }),
  }),
  api: (context) => {
    const change = createChange(context);

    const setPaused = (paused: boolean, event?: KeyboardEvent) => {
      const changed = change("paused", paused, { reason: "press", event });
      if (changed !== false && event) announce(paused ? "Marquee paused" : "Marquee playing");
      return changed;
    };

    return {
      setPaused,
      toggle: (event?: KeyboardEvent) => setPaused(!context.store.get().paused, event),
      measure() {
        const root = elements(context, "root")[0]?.el;
        const copy = elements(context, "copy")[0]?.el;
        const track = copy?.parentElement;
        if (!root || !copy || !track) return;
        const vertical = isVertical(context.store.get());
        const style = getComputedStyle(track);
        const next = {
          rootSize: vertical ? root.clientHeight : root.clientWidth,
          copySize: vertical ? copy.offsetHeight : copy.offsetWidth,
          gapSize: Number.parseFloat(vertical ? style.rowGap : style.columnGap) || 0,
        };
        const state = context.store.get();
        if (
          state.rootSize === next.rootSize &&
          state.copySize === next.copySize &&
          state.gapSize === next.gapSize
        ) {
          return;
        }
        context.store.set(next);
      },
    };
  },
  slots: (slot) => ({
    root: slot({
      role: "marquee",
      attrs: (state) => ({
        "aria-live": "off",
        "aria-keyshortcuts": state.pauseOnKeyboard ? "Space" : undefined,
        tabindex: state.pauseOnKeyboard ? "0" : undefined,
        "data-orientation": isVertical(state) ? "vertical" : "horizontal",
        "data-side": state.side,
        "data-paused": state.paused ? "" : undefined,
        "data-pause-on-hover": state.pauseOnHover ? "" : undefined,
        "data-auto-fill": state.autoFill ? "" : undefined,
        "data-reverse": state.reverse ? "" : undefined,
        style: css({
          "--marquee-duration": `${duration(state).toFixed(3)}s`,
          "--marquee-gap": state.gap,
          "--marquee-root-size": state.rootSize > 0 ? `${state.rootSize}px` : undefined,
          "--marquee-delay": `${state.delay}s`,
          "--marquee-loop-count":
            state.loopCount > 0 && Number.isFinite(state.loopCount)
              ? String(state.loopCount)
              : "infinite",
          "--marquee-direction":
            (state.side === "right" || state.side === "bottom") !== state.reverse
              ? "reverse"
              : "normal",
        }),
      }),
      on: {
        keydown: (event, { el, api, store }) => {
          const key = event as KeyboardEvent;
          if (!store.get().pauseOnKeyboard || key.key !== " " || key.target !== el) return;
          key.preventDefault();
          api.toggle(key);
        },
      },
      bind: (el, part) => {
        prepareAnnouncements(el.ownerDocument);
        const observer = new ResizeObserver(() => part.api.measure());
        observer.observe(el);
        return () => observer.disconnect();
      },
    }),
    content: slot<{}, { copies: number }>({
      state: (state) => ({ copies: repeats(state) * 2 }),
      attrs: (state) => ({
        "data-orientation": isVertical(state) ? "vertical" : "horizontal",
      }),
    }),
    copy: slot<{ value: string }>({
      props: { value: "string" },
      attrs: (state, part) => ({
        "aria-hidden": part.key === "0" ? undefined : "true",
        inert: part.key === "0" ? undefined : "",
        "data-clone": part.key === "0" ? undefined : "",
        "data-orientation": isVertical(state) ? "vertical" : "horizontal",
        "data-auto-fill": state.autoFill ? "" : undefined,
      }),
      bind: (el, part) => {
        if (part.key !== "0") return;
        const observer = new ResizeObserver(() => part.api.measure());
        observer.observe(el);
        return () => observer.disconnect();
      },
    }),
    item: slot({}),
    edge: slot<{ side: MarqueeSide; size?: MarqueeEdgeSize }>({
      props: { side: "string", size: "string" },
      attrs: (_state, part) => ({
        "aria-hidden": "true",
        "data-side": part.props.side,
        "data-size": part.props.size ?? "default",
      }),
    }),
  }),
  agent: { actions: ["setPaused", "toggle"] },
});

const Parts = createParts(marquee, {
  root: "div",
  content: "div",
  copy: "div",
  item: "div",
  edge: "div",
});

const keyframes = `@keyframes marquee-x{to{transform:translateX(calc((-50% - var(--marquee-gap) / 2) * var(--marquee-rtl, 1)))}}@keyframes marquee-y{to{transform:translateY(calc(-50% - var(--marquee-gap) / 2))}}`;

type PartClassName<T> = Omit<
  React.ComponentProps<T extends React.ElementType ? T : never>,
  "className" | "children"
> & {
  className?: string;
  children?: React.ReactNode;
};

function Marquee({ className, children, ...props }: PartClassName<typeof Parts.Root>) {
  return (
    <Parts.Root
      className={cn(
        "group/marquee relative flex w-full overflow-hidden rounded-md outline-none",
        "focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        "data-[orientation=horizontal]:min-w-0 data-[orientation=horizontal]:[contain:inline-size] data-[orientation=vertical]:flex-col",
        "motion-reduce:overflow-auto focus-visible:mask-none!",
        "has-[[data-slot=marquee-edge][data-side=left][data-size=sm]]:mask-l-from-83% has-[[data-slot=marquee-edge][data-side=left][data-size=default]]:mask-l-from-75% has-[[data-slot=marquee-edge][data-side=left][data-size=lg]]:mask-l-from-67%",
        "has-[[data-slot=marquee-edge][data-side=right][data-size=sm]]:mask-r-from-83% has-[[data-slot=marquee-edge][data-side=right][data-size=default]]:mask-r-from-75% has-[[data-slot=marquee-edge][data-side=right][data-size=lg]]:mask-r-from-67%",
        "has-[[data-slot=marquee-edge][data-side=top][data-size=sm]]:mask-t-from-83% has-[[data-slot=marquee-edge][data-side=top][data-size=default]]:mask-t-from-75% has-[[data-slot=marquee-edge][data-side=top][data-size=lg]]:mask-t-from-67%",
        "has-[[data-slot=marquee-edge][data-side=bottom][data-size=sm]]:mask-b-from-83% has-[[data-slot=marquee-edge][data-side=bottom][data-size=default]]:mask-b-from-75% has-[[data-slot=marquee-edge][data-side=bottom][data-size=lg]]:mask-b-from-67%",
        className,
      )}
      {...props}
    >
      <style href="ui-marquee-keyframes" precedence="default">
        {keyframes}
      </style>
      {children}
    </Parts.Root>
  );
}

function MarqueeContent({ className, children, ...props }: PartClassName<typeof Parts.Content>) {
  return (
    <Parts.Content
      className={cn(
        "flex shrink-0 gap-(--marquee-gap) rtl:[--marquee-rtl:-1]",
        "data-[orientation=horizontal]:w-max data-[orientation=vertical]:absolute data-[orientation=vertical]:inset-x-0 data-[orientation=vertical]:top-0 data-[orientation=vertical]:h-max data-[orientation=vertical]:flex-col",
        "[animation-delay:var(--marquee-delay)] [animation-direction:var(--marquee-direction)] [animation-duration:var(--marquee-duration)] [animation-iteration-count:var(--marquee-loop-count)] [animation-timing-function:linear]",
        "data-[orientation=horizontal]:[animation-name:marquee-x] data-[orientation=vertical]:[animation-name:marquee-y]",
        "group-data-paused/marquee:[animation-play-state:paused] group-data-pause-on-hover/marquee:group-hover/marquee:[animation-play-state:paused] has-[:focus-visible]:[animation-play-state:paused]",
        "motion-reduce:animate-none!",
        className,
      )}
      {...props}
    >
      {({ copies }) =>
        Array.from({ length: copies }, (_, index) => (
          <Parts.Copy
            key={index}
            value={String(index)}
            className={cn(
              "flex shrink-0 gap-(--marquee-gap)",
              "data-[orientation=vertical]:flex-col",
              "not-data-auto-fill:data-[orientation=horizontal]:min-w-(--marquee-root-size) not-data-auto-fill:data-[orientation=vertical]:min-h-(--marquee-root-size)",
              "motion-reduce:data-clone:hidden",
            )}
          >
            {children}
          </Parts.Copy>
        ))
      }
    </Parts.Content>
  );
}

function MarqueeItem({ className, ...props }: PartClassName<typeof Parts.Item>) {
  return <Parts.Item className={cn("shrink-0", className)} {...props} />;
}

function MarqueeEdge({ className, side, size, ...props }: PartClassName<typeof Parts.Edge>) {
  return <Parts.Edge side={side} size={size} className={cn("hidden", className)} {...props} />;
}

export { Marquee, MarqueeContent, MarqueeEdge, MarqueeItem, marquee };
export type { MarqueeEdgeSize, MarqueeOptions, MarqueeSide };
