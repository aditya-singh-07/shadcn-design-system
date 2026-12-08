"use client";

import * as React from "react";
import {
  NumberInput as NumberInputPrimitive,
  NumberInputControl as NumberInputControlPrimitive,
  NumberInputDecrement as NumberInputDecrementPrimitive,
  NumberInputGroup as NumberInputGroupPrimitive,
  NumberInputIncrement as NumberInputIncrementPrimitive,
  NumberInputScrubArea as NumberInputScrubAreaPrimitive,
  NumberInputScrubAreaCursor as NumberInputScrubAreaCursorPrimitive,
  createNumberInputController,
} from "@ui-sdk/react/number-input";
import { ChevronDownIcon, ChevronUpIcon, MinusIcon, MoveHorizontalIcon, PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupInput } from "@/components/ui/input-group";
import { cn } from "@/lib/utils";

type WithClassName<T> = Omit<T, "className"> & { className?: string };

function NumberInput({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof NumberInputPrimitive>>) {
  return (
    <NumberInputPrimitive
      className={cn("group/number-input flex w-full flex-col gap-2", className)}
      {...props}
    />
  );
}

function NumberInputGroup({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof NumberInputGroupPrimitive>>) {
  return (
    <NumberInputGroupPrimitive
      render={<InputGroup />}
      className={cn(
        "overflow-hidden bg-transparent",
        "has-[[data-slot=number-input-control]:focus-visible]:border-ring has-[[data-slot=number-input-control]:focus-visible]:ring-3 has-[[data-slot=number-input-control]:focus-visible]:ring-ring/50",
        "has-[[data-slot=number-input-control][aria-invalid=true]]:border-destructive has-[[data-slot=number-input-control][aria-invalid=true]]:ring-3 has-[[data-slot=number-input-control][aria-invalid=true]]:ring-destructive/20 dark:has-[[data-slot=number-input-control][aria-invalid=true]]:ring-destructive/40",
        // A step button at its bound is disabled, which would trip InputGroup's has-disabled look.
        "has-disabled:bg-transparent has-disabled:opacity-100 dark:has-disabled:bg-input/30",
        "data-disabled:bg-input/50 data-disabled:opacity-50 dark:data-disabled:bg-input/80",
        "data-readonly:bg-muted/50",
        "[&>[data-slot=number-input-decrement]:first-child]:border-e [&>[data-slot=number-input-increment]:not(:first-child)]:border-s [&>[data-slot=number-input-decrement]:not(:first-child)]:border-s",
        className,
      )}
      {...props}
    />
  );
}

function NumberInputControl({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof NumberInputControlPrimitive>>) {
  return (
    <NumberInputControlPrimitive
      render={<InputGroupInput />}
      className={cn("h-full tabular-nums read-only:cursor-default", className)}
      {...props}
    />
  );
}

const stepButton =
  "h-full w-8 shrink-0 rounded-none border-0 border-input text-muted-foreground shadow-none hover:text-foreground active:not-aria-[haspopup]:translate-y-0 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg:not([class*='size-'])]:size-3.5";

function NumberInputIncrement({
  className,
  children,
  ...props
}: WithClassName<React.ComponentProps<typeof NumberInputIncrementPrimitive>>) {
  return (
    <NumberInputIncrementPrimitive
      render={<Button type="button" variant="ghost" size="icon" />}
      className={cn(stepButton, className)}
      aria-label="Increase"
      {...props}
    >
      {children ?? <PlusIcon aria-hidden="true" />}
    </NumberInputIncrementPrimitive>
  );
}

function NumberInputDecrement({
  className,
  children,
  ...props
}: WithClassName<React.ComponentProps<typeof NumberInputDecrementPrimitive>>) {
  return (
    <NumberInputDecrementPrimitive
      render={<Button type="button" variant="ghost" size="icon" />}
      className={cn(stepButton, className)}
      aria-label="Decrease"
      {...props}
    >
      {children ?? <MinusIcon aria-hidden="true" />}
    </NumberInputDecrementPrimitive>
  );
}

function NumberInputStepper({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="number-input-stepper"
      className={cn(
        "flex h-full shrink-0 flex-col border-s border-input",
        "*:h-1/2 *:w-6 [&>*+*]:border-t",
        className,
      )}
      {...props}
    >
      <NumberInputIncrement>
        <ChevronUpIcon aria-hidden="true" />
      </NumberInputIncrement>
      <NumberInputDecrement>
        <ChevronDownIcon aria-hidden="true" />
      </NumberInputDecrement>
    </div>
  );
}

function NumberInputScrubArea({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof NumberInputScrubAreaPrimitive>>) {
  return (
    <NumberInputScrubAreaPrimitive
      className={cn(
        "inline-flex w-fit cursor-ew-resize touch-none items-center select-none",
        "data-[orientation=vertical]:cursor-ns-resize data-disabled:cursor-default data-readonly:cursor-default",
        "[&_label]:cursor-[inherit]",
        className,
      )}
      {...props}
    />
  );
}

function NumberInputScrubAreaCursor({
  className,
  children,
  ...props
}: WithClassName<React.ComponentProps<typeof NumberInputScrubAreaCursorPrimitive>>) {
  return (
    <NumberInputScrubAreaCursorPrimitive
      className={cn(
        "pointer-events-none fixed top-0 left-0 z-50 -mt-2.5 -ml-2.5 text-foreground drop-shadow-sm [&_svg:not([class*='size-'])]:size-5",
        className,
      )}
      {...props}
    >
      {children ?? <MoveHorizontalIcon aria-hidden="true" />}
    </NumberInputScrubAreaCursorPrimitive>
  );
}

export {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea,
  NumberInputScrubAreaCursor,
  NumberInputStepper,
  createNumberInputController,
};
