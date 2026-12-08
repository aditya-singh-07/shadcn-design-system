"use client";

import * as React from "react";
import {
  Field as FieldPrimitive,
  FieldDescription as FieldDescriptionPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field";
import {
  Slider as SliderPrimitive,
  SliderControl as SliderControlPrimitive,
  SliderIndicator as SliderIndicatorPrimitive,
  SliderThumb as SliderThumbPrimitive,
  SliderTrack as SliderTrackPrimitive,
  SliderValue as SliderValuePrimitive,
  createSliderController,
} from "@ui-sdk/react/slider";

import { cn } from "@/lib/utils";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";

type WithClassName<T> = Omit<T, "className"> & { className?: string };

type RangeSliderProps<Value extends number | number[]> = WithClassName<
  Parameters<typeof SliderPrimitive<Value>>[0]
>;

function RangeSlider<Value extends number | number[] = number | number[]>({
  className,
  ...props
}: RangeSliderProps<Value>) {
  return (
    <SliderPrimitive<Value>
      className={cn(
        "group/range-slider flex w-full flex-col gap-3 data-disabled:opacity-50",
        "data-[orientation=vertical]:h-full data-[orientation=vertical]:w-auto data-[orientation=vertical]:items-center",
        className,
      )}
      {...props}
    />
  );
}

function RangeSliderControl({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof SliderControlPrimitive>>) {
  return (
    <SliderControlPrimitive
      className={cn(
        "relative flex w-full cursor-pointer touch-none items-center py-2 select-none data-disabled:cursor-not-allowed",
        "data-[orientation=vertical]:min-h-40 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-1 data-[orientation=vertical]:flex-col data-[orientation=vertical]:px-2 data-[orientation=vertical]:py-0",
        className,
      )}
      {...props}
    />
  );
}

function RangeSliderTrack({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof SliderTrackPrimitive>>) {
  return (
    <SliderTrackPrimitive
      className={cn(
        "bg-muted relative grow rounded-full",
        "data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-1.5",
        className,
      )}
      {...props}
    />
  );
}

type RangeSliderIndicatorProps = WithClassName<
  React.ComponentProps<typeof SliderIndicatorPrimitive>
> & {
  /** Shows one tooltip for both thumbs of a range once their own tooltips would overlap. */
  tooltip?: (values: number[]) => React.ReactNode;
  tooltipVisibility?: "active" | "always";
};

function RangeSliderIndicator({
  className,
  tooltip,
  tooltipVisibility = "active",
  children,
  ...props
}: RangeSliderIndicatorProps) {
  return (
    <SliderIndicatorPrimitive
      className={cn("bg-primary rounded-full", className)}
      {...props}
    >
      {tooltip
        ? (state) =>
            Array.isArray(state.value) && state.value.length === 2 ? (
              <RangeSliderMergedTooltip
                orientation={state.orientation}
                visibility={tooltipVisibility}
              >
                {tooltip(state.value)}
              </RangeSliderMergedTooltip>
            ) : null
        : children}
    </SliderIndicatorPrimitive>
  );
}

function RangeSliderMergedTooltip({
  orientation,
  visibility,
  children,
}: {
  orientation: "horizontal" | "vertical";
  visibility: "active" | "always";
  children: React.ReactNode;
}) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const [merged, setMerged] = React.useState(false);

  const measure = React.useCallback(() => {
    const indicator = ref.current?.parentElement;
    const tooltips = indicator?.parentElement?.querySelectorAll<HTMLElement>(
      "[data-slot=range-slider-tooltip]",
    );
    if (!indicator || !tooltips || tooltips.length < 2) return;
    const vertical = orientation === "vertical";
    const sizeOf = (el: HTMLElement) =>
      vertical ? el.offsetHeight : el.offsetWidth;
    const distance = sizeOf(indicator);
    const needed = (sizeOf(tooltips[0]) + sizeOf(tooltips[1])) / 2 + 4;
    setMerged(distance < needed);
  }, [orientation]);

  React.useLayoutEffect(measure);

  React.useEffect(() => {
    const indicator = ref.current?.parentElement;
    if (!indicator) return;
    const observer = new ResizeObserver(measure);
    observer.observe(indicator);
    return () => observer.disconnect();
  }, [measure]);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-slot="range-slider-merged-tooltip"
      data-merged={merged || undefined}
      className={cn(
        "bg-primary text-primary-foreground pointer-events-none absolute rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap tabular-nums opacity-0 shadow-sm transition-opacity",
        orientation === "horizontal"
          ? // Lines up with the thumb tooltips: half the thumb over the track, minus its border, plus their gap.
            "bottom-full left-1/2 mb-3.25 -translate-x-1/2"
          : "start-full top-1/2 ms-3.75 -translate-y-1/2",
        merged &&
          (visibility === "always"
            ? "opacity-100"
            : "group-hover/range-slider:opacity-100 group-has-focus-visible/range-slider:opacity-100 group-data-dragging/range-slider:opacity-100"),
      )}
    >
      {children}
    </span>
  );
}

type RangeSliderThumbProps = WithClassName<
  React.ComponentProps<typeof SliderThumbPrimitive>
> & {
  tooltip?: (value: number) => React.ReactNode;
  tooltipVisibility?: "active" | "always";
};

function RangeSliderThumb({
  className,
  tooltip,
  tooltipVisibility = "active",
  children,
  ...props
}: RangeSliderThumbProps) {
  return (
    <SliderThumbPrimitive
      className={cn(
        "group/thumb border-primary bg-background block size-4 shrink-0 cursor-grab rounded-full border-2 shadow-sm transition-[box-shadow] outline-none",
        "hover:ring-ring/30 has-focus-visible:ring-ring/50 data-dragging:ring-ring/50 hover:ring-4 has-focus-visible:ring-4 data-dragging:cursor-grabbing data-dragging:ring-4",
        "data-disabled:cursor-not-allowed data-disabled:hover:ring-0",
        className,
      )}
      {...props}
    >
      {tooltip
        ? (state) => (
            <span
              aria-hidden="true"
              data-slot="range-slider-tooltip"
              className={cn(
                "bg-primary text-primary-foreground pointer-events-none absolute rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap tabular-nums shadow-sm transition-opacity",
                "group-data-[orientation=horizontal]/thumb:bottom-full group-data-[orientation=horizontal]/thumb:left-1/2 group-data-[orientation=horizontal]/thumb:mb-2.5 group-data-[orientation=horizontal]/thumb:-translate-x-1/2",
                "group-data-[orientation=vertical]/thumb:start-full group-data-[orientation=vertical]/thumb:top-1/2 group-data-[orientation=vertical]/thumb:ms-3 group-data-[orientation=vertical]/thumb:-translate-y-1/2",
                tooltipVisibility === "active" &&
                  "opacity-0 group-hover/thumb:opacity-100 group-has-focus-visible/thumb:opacity-100 group-data-dragging/thumb:opacity-100",
                "group-has-data-merged/range-slider:opacity-0!",
              )}
            >
              {tooltip(state.thumbValue)}
            </span>
          )
        : children}
    </SliderThumbPrimitive>
  );
}

function RangeSliderValue({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof SliderValuePrimitive>>) {
  return (
    <SliderValuePrimitive
      className={cn("text-muted-foreground text-sm tabular-nums", className)}
      {...props}
    />
  );
}

type RangeSliderMark = number | { value: number; label?: React.ReactNode };

type RangeSliderMarksProps = Omit<React.ComponentProps<"div">, "children"> & {
  marks: RangeSliderMark[];
  min?: number;
  max?: number;
};

function RangeSliderMarks({
  marks,
  min = 0,
  max = 100,
  className,
  ...props
}: RangeSliderMarksProps) {
  return (
    <div
      aria-hidden="true"
      data-slot="range-slider-marks"
      className={cn(
        "text-muted-foreground relative -mt-2 h-6 w-full text-xs",
        className,
      )}
      {...props}
    >
      {marks.map((mark) => {
        const { value, label } =
          typeof mark === "number" ? { value: mark, label: mark } : mark;
        return (
          <span
            key={value}
            style={
              {
                "--mark-position": `${((value - min) / (max - min)) * 100}%`,
              } as React.CSSProperties
            }
            className="absolute start-(--mark-position) top-0 flex -translate-x-1/2 flex-col items-center gap-1 rtl:translate-x-1/2"
          >
            <span className="bg-muted-foreground/40 h-1.5 w-px" />
            {label != null && <span className="whitespace-nowrap tabular-nums">{label}</span>}
          </span>
        );
      })}
    </div>
  );
}

function RangeSliderField({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof FieldPrimitive>>) {
  return <FieldPrimitive render={<Field className={className} />} {...props} />;
}

function RangeSliderLabel({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof FieldLabelPrimitive>>) {
  return (
    <FieldLabelPrimitive render={<FieldLabel className={className} />} {...props} />
  );
}

function RangeSliderDescription({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof FieldDescriptionPrimitive>>) {
  return (
    <FieldDescriptionPrimitive
      render={<FieldDescription className={className} />}
      {...props}
    />
  );
}

export {
  RangeSlider,
  RangeSliderControl,
  RangeSliderTrack,
  RangeSliderIndicator,
  RangeSliderThumb,
  RangeSliderValue,
  RangeSliderMarks,
  RangeSliderField,
  RangeSliderLabel,
  RangeSliderDescription,
  createSliderController,
};
export type {
  RangeSliderProps,
  RangeSliderIndicatorProps,
  RangeSliderThumbProps,
  RangeSliderMark,
};
