"use client";

import * as React from "react";
import type { VariantProps } from "class-variance-authority";
import {
  ImageCropper as ImageCropperPrimitive,
  ImageCropperFlip as ImageCropperFlipPrimitive,
  ImageCropperGrid as ImageCropperGridPrimitive,
  ImageCropperHandle as ImageCropperHandlePrimitive,
  ImageCropperImage as ImageCropperImagePrimitive,
  ImageCropperRotate as ImageCropperRotatePrimitive,
  ImageCropperSelection as ImageCropperSelectionPrimitive,
  ImageCropperViewport as ImageCropperViewportPrimitive,
  ImageCropperZoom as ImageCropperZoomPrimitive,
  createImageCropperController,
  type ImageCrop,
  type ImageCropperHandlePosition,
} from "@ui-sdk/react/image-cropper";
import { cropImage } from "@ui-sdk/react/image";
import {
  FlipHorizontal2Icon,
  FlipVertical2Icon,
  RotateCwIcon,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type WithClassName<T> = Omit<T, "className"> & { className?: string };
type ButtonStyleProps = Pick<
  VariantProps<typeof buttonVariants>,
  "variant" | "size"
>;

const imageCropperHandlePositions = [
  "nw",
  "n",
  "ne",
  "e",
  "se",
  "s",
  "sw",
  "w",
] as const satisfies readonly ImageCropperHandlePosition[];

function ImageCropper({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ImageCropperPrimitive>>) {
  return (
    <ImageCropperPrimitive
      className={cn(
        "flex w-full flex-col gap-3 data-disabled:opacity-60",
        className,
      )}
      {...props}
    />
  );
}

function ImageCropperViewport({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ImageCropperViewportPrimitive>>) {
  return (
    <ImageCropperViewportPrimitive
      className={cn(
        "bg-muted relative w-full touch-none overflow-hidden rounded-lg border p-2 select-none",
        "data-[mode=box]:aspect-[var(--image-cropper-aspect-ratio,4/3)] data-[mode=frame]:aspect-square",
        "data-disabled:cursor-default! data-[mode=frame]:cursor-grab data-[mode=frame]:data-dragging:cursor-grabbing",
        "data-loading:animate-pulse",
        className,
      )}
      {...props}
    />
  );
}

function ImageCropperImage({
  className,
  crossOrigin = "anonymous",
  ...props
}: WithClassName<React.ComponentProps<typeof ImageCropperImagePrimitive>>) {
  return (
    <ImageCropperImagePrimitive
      crossOrigin={crossOrigin}
      draggable={false}
      className={cn("max-w-none select-none data-loading:opacity-0", className)}
      {...props}
    />
  );
}

function ImageCropperSelection({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ImageCropperSelectionPrimitive>>) {
  return (
    <ImageCropperSelectionPrimitive
      className={cn(
        "border border-white/90 shadow-[0_0_0_9999px_rgb(0_0_0/0.55)] outline-none",
        "focus-visible:ring-ring/60 transition-[box-shadow] focus-visible:ring-[3px]",
        "data-[mode=box]:cursor-move data-[mode=frame]:pointer-events-none data-[shape=circle]:rounded-full",
        "data-disabled:cursor-default",
        className,
      )}
      {...props}
    />
  );
}

function ImageCropperGrid({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ImageCropperGridPrimitive>>) {
  return (
    <ImageCropperGridPrimitive
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden opacity-0 transition-opacity duration-200 data-dragging:opacity-100 data-[shape=circle]:rounded-full",
        "before:absolute before:inset-y-0 before:left-1/3 before:w-1/3 before:border-x before:border-white/50",
        "after:absolute after:inset-x-0 after:top-1/3 after:h-1/3 after:border-y after:border-white/50",
        className,
      )}
      {...props}
    />
  );
}

function ImageCropperHandle({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ImageCropperHandlePrimitive>>) {
  return (
    <ImageCropperHandlePrimitive
      className={cn(
        "border-primary bg-background absolute z-10 -translate-1/2 rounded-full border-2 shadow-sm outline-none",
        "focus-visible:ring-ring/60 transition-[box-shadow] focus-visible:ring-[3px]",
        "after:absolute after:-inset-2",
        "data-[position=ne]:size-3.5 data-[position=nw]:size-3.5 data-[position=se]:size-3.5 data-[position=sw]:size-3.5",
        "data-[position=n]:h-2 data-[position=n]:w-5 data-[position=s]:h-2 data-[position=s]:w-5",
        "data-[position=e]:h-5 data-[position=e]:w-2 data-[position=w]:h-5 data-[position=w]:w-2",
        "data-[position=n]:cursor-ns-resize data-[position=s]:cursor-ns-resize",
        "data-[position=e]:cursor-ew-resize data-[position=w]:cursor-ew-resize",
        "data-[position=ne]:cursor-nesw-resize data-[position=sw]:cursor-nesw-resize",
        "data-[position=nw]:cursor-nwse-resize data-[position=se]:cursor-nwse-resize",
        "data-disabled:cursor-default! data-loading:hidden",
        className,
      )}
      {...props}
    />
  );
}

function ImageCropperHandles({
  positions = imageCropperHandlePositions,
  className,
}: {
  positions?: readonly ImageCropperHandlePosition[];
  className?: string;
}) {
  return positions.map((position) => (
    <ImageCropperHandle
      key={position}
      position={position}
      className={className}
    />
  ));
}

function ImageCropperZoom({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ImageCropperZoomPrimitive>>) {
  return (
    <ImageCropperZoomPrimitive
      className={cn(
        "accent-primary h-1.5 w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function ImageCropperRotate({
  className,
  children,
  variant = "outline",
  size = "icon",
  ...props
}: WithClassName<React.ComponentProps<typeof ImageCropperRotatePrimitive>> &
  ButtonStyleProps) {
  return (
    <ImageCropperRotatePrimitive
      render={<Button variant={variant} size={size} />}
      className={cn(className)}
      aria-label={children ? undefined : "Rotate"}
      {...props}
    >
      {children ?? <RotateCwIcon />}
    </ImageCropperRotatePrimitive>
  );
}

function ImageCropperFlip({
  className,
  children,
  direction = "horizontal",
  variant = "outline",
  size = "icon",
  ...props
}: WithClassName<React.ComponentProps<typeof ImageCropperFlipPrimitive>> &
  ButtonStyleProps) {
  return (
    <ImageCropperFlipPrimitive
      render={<Button variant={variant} size={size} />}
      direction={direction}
      className={cn(className)}
      aria-label={
        children
          ? undefined
          : direction === "vertical"
            ? "Flip vertically"
            : "Flip horizontally"
      }
      {...props}
    >
      {children ??
        (direction === "vertical" ? (
          <FlipVertical2Icon />
        ) : (
          <FlipHorizontal2Icon />
        ))}
    </ImageCropperFlipPrimitive>
  );
}

export {
  ImageCropper,
  ImageCropperViewport,
  ImageCropperImage,
  ImageCropperSelection,
  ImageCropperGrid,
  ImageCropperHandle,
  ImageCropperHandles,
  ImageCropperZoom,
  ImageCropperRotate,
  ImageCropperFlip,
  createImageCropperController,
  cropImage,
  imageCropperHandlePositions,
  type ImageCrop,
};
