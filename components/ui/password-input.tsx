"use client";

import * as React from "react";
import {
  PasswordInput as PasswordInputPrimitive,
  PasswordInputControl as PasswordInputControlPrimitive,
  PasswordInputToggle as PasswordInputTogglePrimitive,
  createPasswordInputController,
} from "@ui-sdk/react/password-input";
import {
  Meter as MeterPrimitive,
  MeterTrack as MeterTrackPrimitive,
} from "@ui-sdk/react/meter";
import { EyeIcon, EyeOffIcon } from "lucide-react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { cn } from "@/lib/utils";

type WithClassName<T> = Omit<T, "className"> & { className?: string };

function PasswordInput({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof PasswordInputPrimitive>>) {
  return (
    <PasswordInputPrimitive
      render={<InputGroup />}
      className={cn(
        "has-[[data-slot=password-input-control]:focus-visible]:border-ring has-[[data-slot=password-input-control]:focus-visible]:ring-3 has-[[data-slot=password-input-control]:focus-visible]:ring-ring/50",
        className,
      )}
      {...props}
    />
  );
}

function PasswordInputControl({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof PasswordInputControlPrimitive>>) {
  return (
    <PasswordInputControlPrimitive
      render={<InputGroupInput />}
      className={cn(
        "data-visible:tracking-normal not-data-visible:data-filled:tracking-wider",
        className,
      )}
      {...props}
    />
  );
}

function PasswordInputToggle({
  className,
  children,
  size = "icon-xs",
  "aria-label": ariaLabel = "Show password",
  ...props
}: WithClassName<React.ComponentProps<typeof PasswordInputTogglePrimitive>> & {
  size?: "icon-xs" | "xs";
}) {
  return (
    <InputGroupAddon align="inline-end">
      <PasswordInputTogglePrimitive
        render={<InputGroupButton size={size} />}
        aria-label={ariaLabel}
        className={cn(
          "text-muted-foreground hover:text-foreground data-visible:text-foreground",
          className,
        )}
        {...props}
      >
        {children ??
          ((state) =>
            state.visible ? (
              <EyeOffIcon aria-hidden="true" />
            ) : (
              <EyeIcon aria-hidden="true" />
            ))}
      </PasswordInputTogglePrimitive>
    </InputGroupAddon>
  );
}

const strengthLabels = ["Too weak", "Weak", "Fair", "Good", "Strong"] as const;

function getPasswordStrength(password: string) {
  if (!password) return 0;
  const checks = [
    password.length >= 8,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
  const score = password.length < 8 ? Math.min(checks, 1) : checks;
  return password.length >= 14 ? Math.min(score + 1, 4) : score;
}

const strengthColors = [
  "bg-destructive",
  "bg-destructive",
  "bg-warning",
  "bg-success",
  "bg-success",
] as const;

type PasswordStrengthProps = WithClassName<
  Omit<React.ComponentProps<typeof MeterPrimitive>, "value" | "min" | "max">
> & {
  score: number;
  segmentClassName?: string;
};

function PasswordStrength({
  score,
  className,
  segmentClassName,
  getValueLabel,
  ...props
}: PasswordStrengthProps) {
  const value = Math.max(0, Math.min(4, Math.round(score)));
  return (
    <MeterPrimitive
      aria-label="Password strength"
      data-score={value}
      value={value}
      min={0}
      max={4}
      getValueLabel={getValueLabel ?? ((current) => strengthLabels[current] ?? "")}
      className={cn("w-full", className)}
      {...props}
    >
      <MeterTrackPrimitive className="grid grid-cols-4 gap-1">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            aria-hidden="true"
            className={cn(
              "bg-muted h-1 rounded-full transition-colors",
              segment <= value && strengthColors[value],
              segmentClassName,
            )}
          />
        ))}
      </MeterTrackPrimitive>
    </MeterPrimitive>
  );
}

export {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
  PasswordStrength,
  createPasswordInputController,
  getPasswordStrength,
  strengthLabels,
};
export type { PasswordStrengthProps };
