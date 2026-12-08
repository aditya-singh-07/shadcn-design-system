"use client";

import * as React from "react";
import {
  announce,
  createChange,
  definePrimitive,
  prepareAnnouncements,
  type ChangeDetails,
} from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";
import { CheckIcon, CopyIcon, TriangleAlertIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

// "set-value" isn't in the shared vocabulary.
type ClipboardReason = "set-value";

type ClipboardStatus = { copied: boolean; error: Error | null; value: string };

type ClipboardOptions = {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string, details: ChangeDetails<ClipboardReason>) => void;
  onCopy?: (value: string) => void;
  onStatusChange?: (status: ClipboardStatus) => void;
  timeout?: number;
  html?: string;
  disabled?: boolean;
  write?: (value: string, html?: string) => Promise<void>;
};

type ClipboardState = {
  value: string;
  copied: boolean;
  error: string | null;
  disabled: boolean;
};

async function writeToClipboard(value: string, html?: string) {
  const clipboard = globalThis.navigator?.clipboard;
  if (!clipboard) throw new Error("Clipboard is unavailable in this browser");
  if (html && typeof ClipboardItem !== "undefined" && clipboard.write) {
    await clipboard.write([
      new ClipboardItem({
        "text/plain": new Blob([value], { type: "text/plain" }),
        "text/html": new Blob([html], { type: "text/html" }),
      }),
    ]);
    return;
  }
  await clipboard.writeText(value);
}

const clipboard = definePrimitive({
  name: "clipboard",
  options: {
    value: "string",
    defaultValue: "string",
    onValueChange: "callback",
    onCopy: "callback",
    onStatusChange: "callback",
    timeout: "number",
    html: "string",
    disabled: "boolean",
    write: "action",
  },
  controlled: ["value"],
  state: (options: ClipboardOptions): ClipboardState => ({
    value: options.value ?? options.defaultValue ?? "",
    copied: false,
    error: null,
    disabled: options.disabled ?? false,
  }),
  sync: (options) => ({
    ...(options.value === undefined ? {} : { value: options.value }),
    disabled: options.disabled ?? false,
  }),
  api: (context) => {
    const change = createChange(context);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempt = 0;
    let value = context.store.get().value;

    const report = (copied: boolean, error: Error | null) => {
      context.options().onStatusChange?.({ copied, error, value: context.store.get().value });
    };

    const reset = () => {
      clearTimeout(timer);
      timer = undefined;
      const { copied, error } = context.store.get();
      if (!copied && !error) return;
      context.store.set({ copied: false, error: null });
      report(false, null);
    };

    const later = () => {
      clearTimeout(timer);
      const timeout = context.options().timeout ?? 2000;
      if (timeout > 0) timer = setTimeout(reset, timeout);
    };

    context.onDestroy(
      context.store.subscribe(() => {
        const next = context.store.get().value;
        if (next === value) return;
        value = next;
        reset();
      }),
    );
    context.onDestroy(() => clearTimeout(timer));

    return {
      reset,
      setValue(next: string, event?: Event) {
        return change("value", next, { reason: "set-value", event });
      },
      async copy() {
        const state = context.store.get();
        if (state.disabled) return false;
        const { html, write = writeToClipboard, onCopy } = context.options();
        const current = ++attempt;
        try {
          await write(state.value, html);
          if (current !== attempt) return true;
          context.store.set({ copied: true, error: null });
          announce("Copied to clipboard");
          onCopy?.(state.value);
          report(true, null);
          later();
          return true;
        } catch (cause) {
          if (current !== attempt) return false;
          const error = cause instanceof Error ? cause : new Error("Copy failed");
          context.store.set({ copied: false, error: error.message });
          announce(`Copy failed: ${error.message}`, { priority: "assertive" });
          report(false, error);
          later();
          return false;
        }
      },
    };
  },
  slots: (slot) => ({
    root: slot<{}, { copied: boolean; error: string | null; value: string }>({
      role: "group",
      state: (state) => ({ copied: state.copied, error: state.error, value: state.value }),
      attrs: (state) => ({
        "data-copied": state.copied ? "" : undefined,
        "data-error": state.error ? "" : undefined,
        "data-disabled": state.disabled ? "" : undefined,
      }),
      bind: (el) => prepareAnnouncements(el.ownerDocument),
    }),
    label: slot({
      attrs: (state, part) => ({
        id: `${part.id}-label`,
        for: `${part.id}-input`,
        "data-disabled": state.disabled ? "" : undefined,
      }),
      bind: (el) => {
        const root = el.closest<HTMLElement>('[data-slot="clipboard"]');
        if (!root || root.hasAttribute("aria-label")) return;
        root.setAttribute("aria-labelledby", el.id);
        return () => root.removeAttribute("aria-labelledby");
      },
    }),
    control: slot({
      attrs: (state) => ({
        "data-copied": state.copied ? "" : undefined,
        "data-error": state.error ? "" : undefined,
        "data-disabled": state.disabled ? "" : undefined,
      }),
    }),
    input: slot({
      attrs: (state, part) => ({
        id: `${part.id}-input`,
        value: state.value,
        readonly: "",
        disabled: state.disabled ? "" : undefined,
        "aria-invalid": state.error ? "true" : undefined,
        "data-copied": state.copied ? "" : undefined,
      }),
      on: {
        focus: (event) => (event.target as HTMLInputElement).select(),
      },
    }),
    trigger: slot<{}, { copied: boolean; error: string | null }>({
      state: (state) => ({ copied: state.copied, error: state.error }),
      attrs: (state) => ({
        type: "button",
        "aria-disabled": state.disabled ? "true" : undefined,
        "data-copied": state.copied ? "" : undefined,
        "data-error": state.error ? "" : undefined,
      }),
      press: ({ api }) => {
        void api.copy();
      },
    }),
    indicator: slot<{}, { copied: boolean; error: string | null }>({
      state: (state) => ({ copied: state.copied, error: state.error }),
      attrs: (state) => ({
        "data-copied": state.copied ? "" : undefined,
        "data-error": state.error ? "" : undefined,
      }),
    }),
    "value-text": slot<{}, { value: string }>({
      state: (state) => ({ value: state.value }),
    }),
  }),
  agent: { actions: ["copy", "setValue"] },
});

const Parts = createParts(clipboard, {
  root: "div",
  label: "label",
  control: "div",
  input: "input",
  trigger: "button",
  indicator: "span",
  "value-text": "span",
});

type PartClassName<T> = Omit<
  React.ComponentProps<T extends React.ElementType ? T : never>,
  "className"
> & {
  className?: string;
};

type ButtonStyleProps = Pick<React.ComponentProps<typeof Button>, "variant" | "size">;

function Clipboard({ className, ...props }: PartClassName<typeof Parts.Root>) {
  return (
    <Parts.Root
      className={cn("flex w-full flex-col gap-2", className)}
      {...props}
    />
  );
}

function ClipboardLabel({ className, ...props }: PartClassName<typeof Parts.Label>) {
  return (
    <Parts.Label
      render={<Label />}
      className={cn("data-disabled:opacity-50", className)}
      {...props}
    />
  );
}

function ClipboardControl({ className, ...props }: PartClassName<typeof Parts.Control>) {
  return (
    <Parts.Control
      render={<InputGroup />}
      className={cn(
        "has-[[data-slot=clipboard-input]:focus-visible]:border-ring has-[[data-slot=clipboard-input]:focus-visible]:ring-ring/50 has-[[data-slot=clipboard-input]:focus-visible]:ring-3",
        "data-error:border-destructive data-error:ring-destructive/20 dark:data-error:ring-destructive/40 data-error:ring-3",
        className,
      )}
      {...props}
    />
  );
}

function ClipboardInput({ className, ...props }: PartClassName<typeof Parts.Input>) {
  return (
    <Parts.Input
      render={<InputGroupInput />}
      className={cn("text-muted-foreground truncate font-mono text-xs", className)}
      {...props}
    />
  );
}

function ClipboardTrigger({
  className,
  variant = "outline",
  size = "icon",
  ...props
}: PartClassName<typeof Parts.Trigger> & ButtonStyleProps) {
  return (
    <Parts.Trigger
      render={<Button variant={variant} size={size} />}
      className={cn("aria-disabled:pointer-events-none aria-disabled:opacity-50", className)}
      {...props}
    />
  );
}

function ClipboardInputTrigger({
  className,
  size = "icon-xs",
  ...props
}: PartClassName<typeof Parts.Trigger> & {
  size?: React.ComponentProps<typeof InputGroupButton>["size"];
}) {
  return (
    <Parts.Trigger
      render={<InputGroupButton size={size} />}
      className={cn("aria-disabled:pointer-events-none aria-disabled:opacity-50", className)}
      {...props}
    />
  );
}

function ClipboardIndicator({
  className,
  children,
  copied,
  error,
  ...props
}: Omit<PartClassName<typeof Parts.Indicator>, "children"> & {
  children?: React.ReactNode;
  copied?: React.ReactNode;
  error?: React.ReactNode;
}) {
  return (
    <Parts.Indicator
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "data-copied:animate-in data-copied:zoom-in-75 data-error:animate-in data-error:zoom-in-75",
        className,
      )}
      {...props}
    >
      {(state) => {
        if (state.error) return error ?? <TriangleAlertIcon aria-hidden="true" />;
        if (state.copied) return copied ?? <CheckIcon aria-hidden="true" />;
        return children ?? <CopyIcon aria-hidden="true" />;
      }}
    </Parts.Indicator>
  );
}

function ClipboardValueText({ className, ...props }: PartClassName<typeof Parts.ValueText>) {
  return (
    <Parts.ValueText className={cn("truncate", className)} {...props}>
      {({ value }) => value}
    </Parts.ValueText>
  );
}

export {
  Clipboard,
  ClipboardControl,
  ClipboardIndicator,
  ClipboardInput,
  ClipboardInputTrigger,
  ClipboardLabel,
  ClipboardTrigger,
  ClipboardValueText,
  clipboard,
};
export type { ClipboardOptions, ClipboardReason, ClipboardStatus };
