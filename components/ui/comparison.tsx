"use client";

import * as React from "react";
import { isRTL } from "@ui-sdk/core";
import {
  Slider,
  SliderControl,
  SliderThumb,
  SliderTrack,
  createSliderController,
  type SliderValueChangeDetails,
} from "@ui-sdk/react/slider";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftRightIcon,
  ChevronsUpDownIcon,
  ChevronUpIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type ComparisonOrientation = "horizontal" | "vertical";
type ComparisonMode = "drag" | "hover";
type ComparisonItemPosition = "before" | "after";
type ComparisonValueChangeDetails = SliderValueChangeDetails;

type ComparisonContextValue = {
  orientation: ComparisonOrientation;
  label: string;
  handleOnly: boolean;
};

const ComparisonContext = React.createContext<ComparisonContextValue | null>(
  null,
);
const ComparisonItemContext =
  React.createContext<ComparisonItemPosition>("after");

function useComparison() {
  const context = React.useContext(ComparisonContext);
  if (!context) {
    throw new Error("Comparison parts must be used inside <Comparison>.");
  }
  return context;
}

const clamp = (value: number) => Math.min(100, Math.max(0, value));
const round = (value: number) => Math.round(value * 100) / 100;

function pointerPosition(
  event: { clientX: number; clientY: number },
  track: HTMLElement,
  orientation: ComparisonOrientation,
) {
  const rect = track.getBoundingClientRect();
  if (orientation === "vertical") {
    return clamp(((event.clientY - rect.top) / rect.height) * 100);
  }
  const ratio = (event.clientX - rect.left) / rect.width;
  return clamp((isRTL(track) ? 1 - ratio : ratio) * 100);
}

type ComparisonProps = Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onChange"
> & {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number, details: ComparisonValueChangeDetails) => void;
  onValueCommit?: (value: number) => void;
  orientation?: ComparisonOrientation;
  mode?: ComparisonMode;
  handleOnly?: boolean;
  step?: number;
  largeStep?: number;
  disabled?: boolean;
  getValueText?: (value: number) => string;
  "aria-label"?: string;
};

function Comparison({
  value,
  defaultValue = 50,
  onValueChange,
  onValueCommit,
  orientation = "horizontal",
  mode = "drag",
  handleOnly = false,
  step = 1,
  largeStep = 10,
  disabled = false,
  getValueText = (position) => `${Math.round(position)}%`,
  "aria-label": label = "Comparison position",
  className,
  style,
  children,
  onPointerMove,
  ...props
}: ComparisonProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const position = clamp(value ?? uncontrolled);
  const trackRef = React.useRef<HTMLDivElement>(null);
  const grabOffset = React.useRef(0);
  const latest = React.useRef(position);
  const [controller] = React.useState(() => createSliderController<number>());

  // ui-sdk's vertical slider grows upward, while "before" sits on top.
  const toSlider = (next: number) =>
    orientation === "vertical" ? 100 - next : next;

  const handleValueChange = (
    next: number,
    details: ComparisonValueChangeDetails,
  ) => {
    let nextPosition = toSlider(next);
    const event = details.event;
    // The slider snaps pointer moves to `step`; keep pointer input exact so drags stay smooth.
    if (event && "clientX" in event && trackRef.current) {
      nextPosition = clamp(
        pointerPosition(event, trackRef.current, orientation) -
          grabOffset.current,
      );
    }
    nextPosition = round(nextPosition);
    latest.current = nextPosition;
    onValueChange?.(nextPosition, details);
    if (details.canceled || value !== undefined) return;
    setUncontrolled(nextPosition);
  };

  const handlePointerDownCapture = (event: React.PointerEvent) => {
    const track = trackRef.current;
    const onHandle = (event.target as Element).closest(
      "[data-slot=slider-thumb]",
    );
    grabOffset.current =
      track && onHandle
        ? pointerPosition(event, track, orientation) - position
        : 0;
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event);
    if (
      mode !== "hover" ||
      disabled ||
      event.pointerType !== "mouse" ||
      event.buttons !== 0 ||
      !trackRef.current
    ) {
      return;
    }
    grabOffset.current = 0;
    const next = pointerPosition(event, trackRef.current, orientation);
    if (Math.abs(next - position) < 0.01) return;
    controller.setValue(toSlider(next), { event: event.nativeEvent });
  };

  return (
    <ComparisonContext.Provider value={{ orientation, label, handleOnly }}>
      <div
        data-slot="comparison"
        data-orientation={orientation}
        data-mode={mode}
        data-handle-only={handleOnly ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={cn(
          "relative isolate aspect-video w-full touch-none overflow-hidden rounded-xl border bg-muted select-none data-disabled:opacity-50",
          className,
        )}
        style={
          {
            "--comparison-position": `${position}%`,
            ...style,
          } as React.CSSProperties
        }
        onPointerMove={handlePointerMove}
        {...props}
      >
        <Slider
          value={toSlider(position)}
          onValueChange={handleValueChange}
          onValueCommit={() => onValueCommit?.(latest.current)}
          orientation={orientation}
          step={step}
          largeStep={largeStep}
          disabled={disabled}
          controller={controller}
          format={(next) => getValueText(toSlider(next))}
          className="absolute inset-0"
        >
          <SliderControl
            onPointerDownCapture={handlePointerDownCapture}
            className={cn(
              "absolute inset-0",
              orientation === "vertical" ? "cursor-ns-resize" : "cursor-ew-resize",
              (handleOnly || disabled) && "pointer-events-none",
            )}
          >
            <SliderTrack ref={trackRef} className="size-full">
              {children}
            </SliderTrack>
          </SliderControl>
        </Slider>
      </div>
    </ComparisonContext.Provider>
  );
}

function ComparisonItem({
  position,
  className,
  ...props
}: React.ComponentProps<"div"> & { position: ComparisonItemPosition }) {
  const { orientation } = useComparison();

  return (
    <ComparisonItemContext.Provider value={position}>
      <div
        data-slot="comparison-item"
        data-position={position}
        data-orientation={orientation}
        className={cn(
          "pointer-events-none absolute inset-0 overflow-hidden [&_img]:pointer-events-none [&_img]:select-none",
          position === "before" &&
            (orientation === "vertical"
              ? "[clip-path:inset(0_0_calc(100%-var(--comparison-position))_0)]"
              : "[clip-path:inset(0_calc(100%-var(--comparison-position))_0_0)] rtl:[clip-path:inset(0_0_0_calc(100%-var(--comparison-position)))]"),
          className,
        )}
        {...props}
      />
    </ComparisonItemContext.Provider>
  );
}

function ComparisonLabel({
  className,
  ...props
}: React.ComponentProps<typeof Badge>) {
  const { orientation } = useComparison();
  const position = React.useContext(ComparisonItemContext);

  return (
    <Badge
      data-slot="comparison-label"
      variant="secondary"
      className={cn(
        "absolute top-3 start-3 bg-background/80 text-foreground shadow-sm backdrop-blur-sm",
        position === "after" &&
          (orientation === "vertical"
            ? "top-auto bottom-3"
            : "start-auto end-3"),
        className,
      )}
      {...props}
    />
  );
}

type ComparisonHandleVariant = "circle" | "line" | "pill";

function ComparisonHandle({
  variant = "circle",
  className,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof SliderThumb>,
  "className" | "index" | "children"
> & {
  variant?: ComparisonHandleVariant;
  className?: string;
  children?: React.ReactNode;
}) {
  const { orientation, label, handleOnly } = useComparison();
  const vertical = orientation === "vertical";
  const Icon = vertical ? ChevronsUpDownIcon : ChevronsLeftRightIcon;

  return (
    <SliderThumb
      data-variant={variant}
      aria-label={label}
      className={cn(
        "group/handle pointer-events-auto absolute z-10 flex items-center justify-center outline-none",
        "before:absolute before:bg-background before:shadow-[0_0_0_1px_var(--border)]",
        vertical
          ? "h-10 w-full cursor-ns-resize before:inset-x-0 before:top-1/2 before:h-0.5 before:-translate-y-1/2"
          : "h-full w-10 cursor-ew-resize before:inset-y-0 before:start-1/2 before:w-0.5 before:-translate-x-1/2 rtl:before:translate-x-1/2",
        handleOnly && "cursor-grab active:cursor-grabbing",
        className,
      )}
      {...props}
    >
      <span
        data-slot="comparison-handle-knob"
        className={cn(
          "relative flex shrink-0 items-center justify-center bg-background text-foreground shadow-md ring-1 ring-border transition-[box-shadow,scale] group-has-focus-visible/handle:ring-[3px] group-has-focus-visible/handle:ring-ring/50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
          variant === "circle" && "size-9 rounded-full group-active/handle:scale-95",
          variant === "pill" &&
            cn("rounded-full group-active/handle:scale-95", vertical ? "h-14 w-8 flex-col" : "h-8 w-14"),
          variant === "line" && cn("rounded-full", vertical ? "h-1.5 w-10" : "h-10 w-1.5"),
        )}
      >
        {variant === "line"
          ? null
          : (children ??
            (variant === "pill" ? (
              vertical ? (
                <>
                  <ChevronUpIcon aria-hidden="true" />
                  <ChevronDownIcon aria-hidden="true" />
                </>
              ) : (
                <>
                  <ChevronLeftIcon aria-hidden="true" />
                  <ChevronRightIcon aria-hidden="true" />
                </>
              )
            ) : (
              <Icon aria-hidden="true" />
            )))}
      </span>
    </SliderThumb>
  );
}

export {
  Comparison,
  ComparisonHandle,
  ComparisonItem,
  ComparisonLabel,
  type ComparisonHandleVariant,
  type ComparisonItemPosition,
  type ComparisonMode,
  type ComparisonOrientation,
  type ComparisonProps,
  type ComparisonValueChangeDetails,
};
