"use client";

import * as React from "react";
import {
  ColorPicker as ColorPickerPrimitive,
  ColorPickerArea as ColorPickerAreaPrimitive,
  ColorPickerAreaCanvas as ColorPickerAreaCanvasPrimitive,
  ColorPickerAreaThumb as ColorPickerAreaThumbPrimitive,
  ColorPickerChannelInput as ColorPickerChannelInputPrimitive,
  ColorPickerEyeDropper as ColorPickerEyeDropperPrimitive,
  ColorPickerInput as ColorPickerInputPrimitive,
  ColorPickerSlider as ColorPickerSliderPrimitive,
  ColorPickerSliderThumb as ColorPickerSliderThumbPrimitive,
  ColorPickerSwatch as ColorPickerSwatchPrimitive,
  ColorPickerSwatches as ColorPickerSwatchesPrimitive,
  ColorPickerSwatchItem as ColorPickerSwatchItemPrimitive,
  createColorPickerController,
} from "@ui-sdk/react/color-picker";
import { PipetteIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const checkerboard =
  "bg-[repeating-conic-gradient(var(--muted)_0_25%,var(--background)_0_50%)] bg-size-[8px_8px]";

const thumb =
  "size-4 -translate-1/2 rtl:translate-x-1/2 rounded-full border-2 border-white bg-(--color-picker-color) shadow-sm ring-1 ring-black/10 outline-none transition-[box-shadow] focus-visible:ring-[3px] focus-visible:ring-ring/50";

type WithClassName<T> = Omit<T, "className"> & { className?: string };

function ColorPicker({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ColorPickerPrimitive>>) {
  return (
    <ColorPickerPrimitive
      className={cn(
        "flex w-64 flex-col gap-3 data-disabled:pointer-events-none data-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function ColorPickerArea({
  className,
  children,
  ...props
}: WithClassName<React.ComponentProps<typeof ColorPickerAreaPrimitive>>) {
  return (
    <ColorPickerAreaPrimitive
      className={cn(
        "relative h-40 w-full touch-none rounded-md border bg-(image:--color-area-background) has-[[data-slot=color-picker-area-canvas]]:bg-muted",
        className,
      )}
      {...props}
    >
      {children ?? <ColorPickerAreaThumb />}
    </ColorPickerAreaPrimitive>
  );
}

function ColorPickerAreaCanvas({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ColorPickerAreaCanvasPrimitive>>) {
  return (
    <ColorPickerAreaCanvasPrimitive
      className={cn("absolute inset-0 size-full rounded-[inherit]", className)}
      {...props}
    />
  );
}

function ColorPickerAreaThumb({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ColorPickerAreaThumbPrimitive>>) {
  return (
    <ColorPickerAreaThumbPrimitive
      className={cn(thumb, "cursor-grab active:cursor-grabbing", className)}
      {...props}
    />
  );
}

function ColorPickerSlider({
  className,
  children,
  ...props
}: WithClassName<React.ComponentProps<typeof ColorPickerSliderPrimitive>>) {
  return (
    <ColorPickerSliderPrimitive
      className={cn(
        "relative h-3 w-full shrink-0 touch-none rounded-full",
        "data-[orientation=vertical]:h-auto data-[orientation=vertical]:min-h-40 data-[orientation=vertical]:w-3",
        "data-[channel=alpha]:[background:var(--color-slider-background),repeating-conic-gradient(var(--muted)_0_25%,var(--background)_0_50%)_0_0/8px_8px]",
        "not-data-[channel=alpha]:[background:var(--color-slider-background)]",
        className,
      )}
      {...props}
    >
      {children ?? <ColorPickerSliderThumb />}
    </ColorPickerSliderPrimitive>
  );
}

function ColorPickerSliderThumb({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ColorPickerSliderThumbPrimitive>>) {
  return (
    <ColorPickerSliderThumbPrimitive
      className={cn(
        thumb,
        // Vertical thumbs are placed with `bottom`, so they shift down by half instead of up.
        "data-[orientation=horizontal]:top-1/2 data-[orientation=vertical]:inset-s-1/2 data-[orientation=vertical]:translate-y-1/2",
        className,
      )}
      {...props}
    />
  );
}

function ColorPickerSwatch({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ColorPickerSwatchPrimitive>>) {
  return (
    <ColorPickerSwatchPrimitive
      className={cn(
        "relative size-9 shrink-0 overflow-hidden rounded-md border",
        checkerboard,
        "after:absolute after:inset-0 after:bg-(--color-picker-color) after:content-['']",
        className,
      )}
      {...props}
    />
  );
}

function ColorPickerInput({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ColorPickerInputPrimitive>>) {
  return (
    <ColorPickerInputPrimitive
      render={<Input />}
      className={cn("font-mono text-sm", className)}
      {...props}
    />
  );
}

function ColorPickerChannelInput({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ColorPickerChannelInputPrimitive>>) {
  return (
    <ColorPickerChannelInputPrimitive
      render={<Input />}
      className={cn("min-w-0 px-2 text-center font-mono text-sm tabular-nums", className)}
      {...props}
    />
  );
}

function ColorPickerEyeDropper({
  className,
  children,
  ...props
}: WithClassName<React.ComponentProps<typeof ColorPickerEyeDropperPrimitive>>) {
  return (
    <ColorPickerEyeDropperPrimitive
      render={<Button variant="outline" size="icon" />}
      className={cn("shrink-0 data-unsupported:hidden", className)}
      {...props}
    >
      {children ?? <PipetteIcon aria-hidden="true" />}
    </ColorPickerEyeDropperPrimitive>
  );
}

function ColorPickerSwatches({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ColorPickerSwatchesPrimitive>>) {
  return (
    <ColorPickerSwatchesPrimitive
      className={cn("flex flex-wrap gap-2", className)}
      {...props}
    />
  );
}

function ColorPickerSwatchItem({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ColorPickerSwatchItemPrimitive>>) {
  return (
    <ColorPickerSwatchItemPrimitive
      className={cn(
        "relative size-7 cursor-pointer overflow-hidden rounded-md border outline-none transition-[box-shadow,scale]",
        checkerboard,
        "after:absolute after:inset-0 after:bg-(--color-picker-color) after:content-['']",
        "hover:scale-110 focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "aria-selected:ring-2 aria-selected:ring-ring aria-selected:ring-offset-2 aria-selected:ring-offset-background",
        className,
      )}
      {...props}
    />
  );
}

export {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaCanvas,
  ColorPickerAreaThumb,
  ColorPickerChannelInput,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
  createColorPickerController,
};
