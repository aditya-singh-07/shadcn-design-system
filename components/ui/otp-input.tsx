"use client";

import * as React from "react";
import {
  OTPInput as OTPInputPrimitive,
  OTPInputGroup as OTPInputGroupPrimitive,
  OTPInputSeparator as OTPInputSeparatorPrimitive,
  OTPInputSlot as OTPInputSlotPrimitive,
  createOTPInputController,
} from "@ui-sdk/react/otp-input";
import { cva, type VariantProps } from "class-variance-authority";
import { MinusIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const otpInputVariants = cva(
  "group/otp relative flex w-fit items-center gap-2 data-disabled:opacity-50",
  {
    variants: {
      size: {
        sm: "[--otp-slot-size:--spacing(7)] [--otp-caret:--spacing(3.5)] text-xs",
        default: "[--otp-slot-size:--spacing(8)] [--otp-caret:--spacing(4)] text-sm",
        lg: "[--otp-slot-size:--spacing(10)] [--otp-caret:--spacing(5)] text-base",
        xl: "[--otp-slot-size:--spacing(12)] [--otp-caret:--spacing(6)] text-xl",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

const OTPInputContext = React.createContext<{ mask: boolean }>({ mask: false });

type OTPInputProps = Omit<
  React.ComponentProps<typeof OTPInputPrimitive>,
  "className"
> &
  VariantProps<typeof otpInputVariants> & {
    className?: string;
    invalid?: boolean;
    mask?: boolean;
  };

function OTPInput({
  className,
  size,
  invalid,
  mask = false,
  autoComplete = "one-time-code",
  "aria-invalid": ariaInvalid,
  ...props
}: OTPInputProps) {
  const isInvalid = invalid || ariaInvalid === true || ariaInvalid === "true";

  return (
    <OTPInputContext.Provider value={{ mask }}>
      <OTPInputPrimitive
        data-size={size ?? "default"}
        data-invalid={isInvalid || undefined}
        aria-invalid={isInvalid || undefined}
        autoComplete={autoComplete}
        className={cn(otpInputVariants({ size }), className)}
        {...props}
      />
    </OTPInputContext.Provider>
  );
}

type OTPInputGroupProps = Omit<
  React.ComponentProps<typeof OTPInputGroupPrimitive>,
  "className"
> & {
  className?: string;
  variant?: "joined" | "separated";
};

function OTPInputGroup({
  className,
  variant = "joined",
  ...props
}: OTPInputGroupProps) {
  return (
    <OTPInputGroupPrimitive
      data-variant={variant}
      className={cn(
        "group/otp-group flex items-center rounded-lg data-[variant=separated]:gap-2",
        className,
      )}
      {...props}
    />
  );
}

type OTPInputSlotProps = Omit<
  React.ComponentProps<typeof OTPInputSlotPrimitive>,
  "className" | "children"
> & {
  className?: string;
};

function OTPInputSlot({ className, ...props }: OTPInputSlotProps) {
  const { mask } = React.useContext(OTPInputContext);

  return (
    <OTPInputSlotPrimitive
      className={cn(
        "relative flex size-(--otp-slot-size) items-center justify-center border-y border-r border-input font-medium tabular-nums transition-all outline-none first:rounded-l-lg first:border-l last:rounded-r-lg dark:bg-input/30",
        "group-data-[variant=separated]/otp-group:rounded-lg group-data-[variant=separated]/otp-group:border-l",
        "data-active:z-10 data-active:border-ring data-active:ring-3 data-active:ring-ring/50",
        "group-data-invalid/otp:border-destructive group-data-invalid/otp:data-active:border-destructive group-data-invalid/otp:data-active:ring-destructive/20 dark:group-data-invalid/otp:data-active:ring-destructive/40",
        "group-data-disabled/otp:cursor-not-allowed",
        className,
      )}
      {...props}
    >
      {(state) => (
        <>
          {state.char !== null &&
            (mask ? (
              <span
                aria-hidden="true"
                className="size-[calc(var(--otp-caret)/2)] rounded-full bg-foreground"
              />
            ) : (
              state.char
            ))}
          {state.hasFakeCaret && (
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="h-(--otp-caret) w-px animate-caret-blink bg-foreground motion-reduce:animate-none" />
            </span>
          )}
        </>
      )}
    </OTPInputSlotPrimitive>
  );
}

type OTPInputSeparatorProps = Omit<
  React.ComponentProps<typeof OTPInputSeparatorPrimitive>,
  "className"
> & {
  className?: string;
};

function OTPInputSeparator({
  className,
  children,
  ...props
}: OTPInputSeparatorProps) {
  return (
    <OTPInputSeparatorPrimitive
      className={cn(
        "flex items-center text-muted-foreground [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      {children ?? <MinusIcon aria-hidden="true" />}
    </OTPInputSeparatorPrimitive>
  );
}

export {
  OTPInput,
  OTPInputGroup,
  OTPInputSlot,
  OTPInputSeparator,
  createOTPInputController,
  otpInputVariants,
};
export type { OTPInputProps };
