"use client";

import * as React from "react";
import { createChange, definePrimitive, type ChangeDetails } from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";

import { InputGroup, InputGroupInput } from "@/components/ui/input-group";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type MaskOptions = { currency: string; locale: string };

type MaskPattern = {
  pattern?: string;
  transform?: (value: string, options: MaskOptions) => string;
  format?: (value: string, options: MaskOptions) => string;
  validate?: (value: string, options: MaskOptions) => boolean;
  isValueChar?: (char: string, options: MaskOptions) => boolean;
  placeholder?: string;
  inputMode?: "numeric" | "decimal" | "text";
};

type MaskPatternKey =
  | "phone"
  | "ssn"
  | "date"
  | "time"
  | "creditCard"
  | "creditCardExpiry"
  | "zipCode"
  | "zipCodeExtended"
  | "currency"
  | "percentage"
  | "licensePlate"
  | "ipv4"
  | "macAddress"
  | "isbn"
  | "ein";

type MaskValidationMode = "onChange" | "onBlur" | "onTouched" | "onSubmit" | "all";

type MaskInputReason = "input-change" | "paste" | "cut" | "imperative" | "reset";

type MaskInputChangeDetails = ChangeDetails<MaskInputReason> & { unmasked: string };

const SLOT = "#";

const onlyDigits = (value: string) => value.replace(/\D/g, "");
const alphanumeric = (value: string) => value.replace(/[^a-z0-9]/gi, "").toUpperCase();
const hexadecimal = (value: string) => value.replace(/[^0-9a-f]/gi, "").toUpperCase();
const filled = (length: number) => (value: string) => value.length === length;

function luhn(value: string) {
  let sum = 0;
  for (let index = 0; index < value.length; index++) {
    let digit = Number(value[value.length - 1 - index]);
    if (index % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
}

function validDate(value: string) {
  if (value.length !== 8) return false;
  const month = Number(value.slice(0, 2));
  const day = Number(value.slice(2, 4));
  const year = Number(value.slice(4));
  if (month < 1 || month > 12 || day < 1 || year < 1000) return false;
  return day <= new Date(year, month, 0).getDate();
}

function numberParts(options: MaskOptions) {
  const formatter = new Intl.NumberFormat(options.locale, {
    style: "currency",
    currency: options.currency,
  });
  const decimal = formatter.formatToParts(1.1).find((part) => part.type === "decimal")?.value ?? ".";
  return { decimal, fractionDigits: formatter.resolvedOptions().maximumFractionDigits ?? 2 };
}

function decimalTransform(maxInteger: number, fractionDigits: number, separators: string[]) {
  return (raw: string) => {
    let integer = "";
    let fraction = "";
    let dotted = false;
    for (const char of raw) {
      if (/\d/.test(char)) {
        if (dotted) {
          if (fraction.length < fractionDigits) fraction += char;
        } else if (integer.length < maxInteger) {
          integer += char;
        }
      } else if (separators.includes(char) && !dotted && fractionDigits > 0) {
        dotted = true;
      }
    }
    integer = integer.replace(/^0+(?=\d)/, "");
    if (dotted && integer === "") integer = "0";
    return dotted ? `${integer}.${fraction}` : integer;
  };
}

function currencySeparators(options: MaskOptions) {
  const { decimal } = numberParts(options);
  return decimal === "." ? ["."] : [decimal];
}

const currencyMask: MaskPattern = {
  inputMode: "decimal",
  transform: (raw, options) => {
    const { fractionDigits } = numberParts(options);
    return decimalTransform(12, fractionDigits, currencySeparators(options))(raw);
  },
  isValueChar: (char, options) => /\d/.test(char) || currencySeparators(options).includes(char),
  format: (value, options) => {
    if (value === "") return "";
    const [integer = "0", fraction] = value.split(".");
    const { decimal } = numberParts(options);
    const parts = new Intl.NumberFormat(options.locale, {
      style: "currency",
      currency: options.currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).formatToParts(Number(integer));
    const last = parts.findLastIndex((part) => part.type === "integer" || part.type === "group");
    return parts
      .map((part, index) =>
        index === last && fraction !== undefined ? `${part.value}${decimal}${fraction}` : part.value,
      )
      .join("");
  },
  validate: (value) => value !== "" && Number.isFinite(Number(value)),
};

const percentageMask: MaskPattern = {
  inputMode: "decimal",
  placeholder: "0.00%",
  transform: decimalTransform(3, 2, ["."]),
  isValueChar: (char) => /[\d.]/.test(char),
  format: (value) => (value === "" ? "" : `${value}%`),
  validate: (value) => Number(value) >= 0 && Number(value) <= 100,
};

const ipv4Mask: MaskPattern = {
  inputMode: "decimal",
  placeholder: "192.168.0.1",
  transform: (raw) => {
    const segments: string[] = [""];
    for (const char of raw) {
      const current = segments.length - 1;
      if (char === ".") {
        if (segments[current] !== "" && segments.length < 4) segments.push("");
      } else if (/\d/.test(char)) {
        if (segments[current].length === 3) {
          if (segments.length === 4) continue;
          segments.push("");
        }
        segments[segments.length - 1] += char;
      }
    }
    return segments.join(".");
  },
  isValueChar: (char) => /\d/.test(char),
  validate: (value) => {
    const segments = value.split(".");
    return (
      segments.length === 4 &&
      segments.every((segment) => /^\d{1,3}$/.test(segment) && Number(segment) <= 255)
    );
  },
};

const MASK_PATTERNS: Record<MaskPatternKey, MaskPattern> = {
  phone: {
    pattern: "(###) ###-####",
    transform: (value) => {
      const digits = onlyDigits(value);
      return digits.length > 10 && digits.startsWith("1") ? digits.slice(1) : digits;
    },
    validate: filled(10),
  },
  ssn: {
    pattern: "###-##-####",
    validate: (value) => value.length === 9 && !/^(000|666|9)/.test(value),
  },
  date: { pattern: "##/##/####", placeholder: "MM/DD/YYYY", validate: validDate },
  time: {
    pattern: "##:##",
    placeholder: "HH:MM",
    validate: (value) =>
      value.length === 4 && Number(value.slice(0, 2)) < 24 && Number(value.slice(2)) < 60,
  },
  creditCard: {
    pattern: "#### #### #### ####",
    placeholder: "0000 0000 0000 0000",
    validate: (value) => value.length === 16 && luhn(value),
  },
  creditCardExpiry: {
    pattern: "##/##",
    placeholder: "MM/YY",
    validate: (value) => {
      if (value.length !== 4) return false;
      const month = Number(value.slice(0, 2));
      if (month < 1 || month > 12) return false;
      const now = new Date();
      const year = 2000 + Number(value.slice(2));
      return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
    },
  },
  zipCode: { pattern: "#####", validate: filled(5) },
  zipCodeExtended: { pattern: "#####-####", validate: filled(9) },
  currency: currencyMask,
  percentage: percentageMask,
  licensePlate: {
    pattern: "###-###",
    placeholder: "ABC-123",
    inputMode: "text",
    transform: alphanumeric,
    validate: filled(6),
  },
  ipv4: ipv4Mask,
  macAddress: {
    pattern: "##:##:##:##:##:##",
    placeholder: "00:1B:44:11:3A:B7",
    inputMode: "text",
    transform: hexadecimal,
    validate: filled(12),
  },
  isbn: {
    pattern: "###-#-###-#####-#",
    validate: (value) => value.length === 13 && /^97[89]/.test(value),
  },
  ein: { pattern: "##-#######", validate: filled(9) },
};

function resolveMask(mask: MaskPatternKey | MaskPattern | undefined) {
  if (!mask) return undefined;
  return typeof mask === "string" ? MASK_PATTERNS[mask] : mask;
}

function capacity(pattern: string) {
  return pattern.split("").filter((char) => char === SLOT).length;
}

function applyPattern(value: string, pattern: string) {
  let output = "";
  let index = 0;
  for (const char of pattern) {
    if (index >= value.length) break;
    if (char === SLOT) output += value[index++];
    else output += char;
  }
  return output;
}

function unmaskWith(mask: MaskPattern, raw: string, options: MaskOptions) {
  const value = (mask.transform ?? onlyDigits)(raw, options);
  return mask.pattern ? value.slice(0, capacity(mask.pattern)) : value;
}

function formatWith(mask: MaskPattern, unmasked: string, options: MaskOptions) {
  if (mask.format) return mask.format(unmasked, options);
  if (mask.pattern) return applyPattern(unmasked, mask.pattern);
  return unmasked;
}

function isValueCharWith(mask: MaskPattern, char: string, options: MaskOptions) {
  if (mask.isValueChar) return mask.isValueChar(char, options);
  return (mask.transform ?? onlyDigits)(char, options) !== "";
}

function maskOptionsOf(options: { currency?: string; locale?: string }): MaskOptions {
  return { currency: options.currency ?? "USD", locale: options.locale ?? "en-US" };
}

function unmask(
  value: string,
  mask: MaskPatternKey | MaskPattern | undefined,
  options: { currency?: string; locale?: string } = {},
) {
  const resolved = resolveMask(mask);
  return resolved ? unmaskWith(resolved, value, maskOptionsOf(options)) : value;
}

function formatMask(
  value: string,
  mask: MaskPatternKey | MaskPattern | undefined,
  options: { currency?: string; locale?: string } = {},
) {
  const resolved = resolveMask(mask);
  if (!resolved) return value;
  const maskOptions = maskOptionsOf(options);
  return formatWith(resolved, unmaskWith(resolved, value, maskOptions), maskOptions);
}

type MaskInputOptions = {
  mask?: MaskPatternKey | MaskPattern;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string, details: MaskInputChangeDetails) => void;
  onValidate?: (valid: boolean, unmasked: string) => void;
  validationMode?: MaskValidationMode;
  currency?: string;
  locale?: string;
  placeholder?: string;
  maskPlaceholder?: string;
  withoutMask?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
};

type MaskInputState = {
  value: string;
  initial: string;
  focused: boolean;
  touched: boolean;
  submitted: boolean;
  valid: boolean | null;
  invalidProp: boolean | undefined;
  placeholder: string | undefined;
  maskPlaceholder: string | undefined;
  inputMode: string | undefined;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
};

function normalize(options: MaskInputOptions, value: string) {
  if (options.withoutMask) return value;
  return formatMask(value, options.mask, options);
}

function fromOptions(options: MaskInputOptions) {
  const mask = options.withoutMask ? undefined : resolveMask(options.mask);
  return {
    invalidProp: options.invalid,
    placeholder: options.placeholder,
    maskPlaceholder:
      options.maskPlaceholder ??
      mask?.placeholder ??
      (mask?.pattern ? mask.pattern.replaceAll(SLOT, "_") : undefined),
    inputMode: mask?.inputMode ?? (mask ? "numeric" : undefined),
    disabled: options.disabled ?? false,
    readOnly: options.readOnly ?? false,
    required: options.required ?? false,
  };
}

function isInvalid(state: MaskInputState) {
  if (state.invalidProp !== undefined) return state.invalidProp;
  return state.valid === false;
}

function reasonOf(event: Event): MaskInputReason {
  const type = (event as InputEvent).inputType ?? "";
  if (type === "insertFromPaste" || type === "insertFromDrop") return "paste";
  if (type === "deleteByCut") return "cut";
  return "input-change";
}

const maskInput = definePrimitive({
  name: "mask-input",
  options: {
    mask: "value",
    value: "string",
    defaultValue: "string",
    onValueChange: "callback",
    onValidate: "callback",
    validationMode: "string",
    currency: "string",
    locale: "string",
    placeholder: "string",
    maskPlaceholder: "string",
    withoutMask: "boolean",
    invalid: "boolean",
    disabled: "boolean",
    readOnly: "boolean",
    required: "boolean",
  },
  controlled: ["value"],
  state: (options: MaskInputOptions): MaskInputState => {
    const initial = normalize(options, options.value ?? options.defaultValue ?? "");
    return {
      value: initial,
      initial: normalize(options, options.defaultValue ?? ""),
      focused: false,
      touched: false,
      submitted: false,
      valid: null,
      ...fromOptions(options),
    };
  },
  sync: (options) => ({
    ...fromOptions(options),
    ...(options.value === undefined ? {} : { value: normalize(options, options.value) }),
  }),
  api: (context) => {
    const change = createChange(context);

    const current = () => {
      const options = context.options();
      const mask = options.withoutMask ? undefined : resolveMask(options.mask);
      return { options, mask, maskOptions: maskOptionsOf(options) };
    };

    const unmaskedOf = (value: string) => {
      const { mask, maskOptions } = current();
      return mask ? unmaskWith(mask, value, maskOptions) : value;
    };

    const validate = (value = context.store.get().value) => {
      const { options, mask, maskOptions } = current();
      const unmasked = unmaskedOf(value);
      let valid: boolean;
      if (unmasked === "") valid = !options.required;
      else if (!mask) valid = true;
      else if (mask.validate) valid = mask.validate(unmasked, maskOptions);
      else valid = mask.pattern ? unmasked.length === capacity(mask.pattern) : true;
      context.store.set({ valid });
      options.onValidate?.(valid, unmasked);
      return valid;
    };

    const shouldValidateOnChange = () => {
      const { validationMode = "onBlur" } = context.options();
      const { touched, submitted, valid } = context.store.get();
      if (valid === false) return true;
      if (validationMode === "onChange" || validationMode === "all") return true;
      if (validationMode === "onTouched") return touched;
      if (validationMode === "onSubmit") return submitted;
      return false;
    };

    const commit = (value: string, reason: MaskInputReason, event?: Event) => {
      const changed = change("value", value, { reason, event, unmasked: unmaskedOf(value) });
      if (changed !== false && shouldValidateOnChange()) validate(value);
      return changed;
    };

    const apply = (
      el: HTMLInputElement,
      raw: string,
      caret: number,
      inserting: boolean,
      reason: MaskInputReason,
      event: Event,
    ) => {
      const { mask, maskOptions } = current();
      if (!mask) return;
      const previous = context.store.get().value;
      const before = Array.from(raw.slice(0, caret)).filter((char) =>
        isValueCharWith(mask, char, maskOptions),
      ).length;
      const next = formatWith(mask, unmaskWith(mask, raw, maskOptions), maskOptions);
      el.value = next;
      let position = 0;
      let seen = 0;
      while (position < next.length && seen < before) {
        if (isValueCharWith(mask, next[position], maskOptions)) seen++;
        position++;
      }
      if (inserting) {
        while (position < next.length && !isValueCharWith(mask, next[position], maskOptions)) {
          position++;
        }
      }
      if (seen === 0 && !inserting) position = 0;
      if (el.ownerDocument.activeElement === el) el.setSelectionRange(position, position);
      if (next !== previous && commit(next, reason, event) === false) {
        el.value = previous;
      }
    };

    return {
      validate,
      getUnmaskedValue: () => unmaskedOf(context.store.get().value),
      setValue(value: string) {
        return commit(normalize(context.options(), value), "imperative");
      },
      clear() {
        return commit("", "imperative");
      },
      handleInput(event: Event, el: HTMLInputElement) {
        const { mask, maskOptions } = current();
        const previous = context.store.get().value;
        if (!mask) {
          if (commit(el.value, reasonOf(event), event) === false) el.value = previous;
          return;
        }
        const raw = el.value;
        const inputType = (event as InputEvent).inputType ?? "";
        const caret = el.selectionStart ?? raw.length;
        const full = mask.pattern
          ? unmaskWith(mask, previous, maskOptions).length === capacity(mask.pattern)
          : false;

        if (full && inputType === "insertText" && raw.length > previous.length) {
          el.value = previous;
          const position = Math.max(0, caret - 1);
          el.setSelectionRange(position, position);
          return;
        }
        apply(el, raw, caret, inputType.startsWith("insert"), reasonOf(event), event);
      },
      handleDeleteKey(event: KeyboardEvent, el: HTMLInputElement) {
        const { mask, maskOptions } = current();
        if (!mask || event.metaKey || event.ctrlKey || event.altKey) return;
        const start = el.selectionStart;
        if (start === null || start !== el.selectionEnd) return;
        const value = el.value;
        const backward = event.key === "Backspace";
        const neighbor = backward ? value[start - 1] : value[start];
        if (neighbor === undefined || isValueCharWith(mask, neighbor, maskOptions)) return;
        event.preventDefault();
        let target = backward ? start - 1 : start;
        while (target >= 0 && target < value.length && !isValueCharWith(mask, value[target], maskOptions)) {
          target += backward ? -1 : 1;
        }
        if (target < 0 || target >= value.length) return;
        const raw = value.slice(0, target) + value.slice(target + 1);
        apply(el, raw, backward ? target : start, false, "input-change", event);
      },
      setFocused(focused: boolean) {
        context.store.set({ focused });
        if (focused) return;
        context.store.set({ touched: true });
        const { validationMode = "onBlur" } = context.options();
        if (validationMode === "onBlur" || validationMode === "onTouched" || validationMode === "all") {
          validate();
        }
      },
      markSubmitted() {
        context.store.set({ submitted: true });
        validate();
      },
      reset(event?: Event) {
        context.store.set({ touched: false, submitted: false, valid: null });
        change("value", context.store.get().initial, {
          reason: "reset",
          event,
          unmasked: unmaskedOf(context.store.get().initial),
        });
      },
    };
  },
  slots: (slot) => ({
    root: slot<{}, { value: string; invalid: boolean; focused: boolean }>({
      state: (state) => ({ value: state.value, invalid: isInvalid(state), focused: state.focused }),
      attrs: (state) => {
        const invalid = isInvalid(state);
        return {
          type: "text",
          autocomplete: "off",
          inputmode: state.inputMode,
          placeholder:
            state.focused && state.maskPlaceholder ? state.maskPlaceholder : state.placeholder,
          disabled: state.disabled ? "" : undefined,
          readonly: state.readOnly ? "" : undefined,
          required: state.required ? "" : undefined,
          "aria-invalid": invalid ? "true" : undefined,
          "data-invalid": invalid ? "" : undefined,
          "data-disabled": state.disabled ? "" : undefined,
          "data-readonly": state.readOnly ? "" : undefined,
          "data-required": state.required ? "" : undefined,
          "data-filled": state.value ? "" : undefined,
        };
      },
      on: {
        input: (event, { el, api }) => api.handleInput(event, el as HTMLInputElement),
        keydown: (event, { el, api }) => {
          const key = event as KeyboardEvent;
          if (key.key !== "Backspace" && key.key !== "Delete") return;
          api.handleDeleteKey(key, el as HTMLInputElement);
        },
        focus: (_event, { api }) => api.setFocused(true),
        blur: (_event, { api }) => api.setFocused(false),
        invalid: (_event, { api }) => api.markSubmitted(),
      },
      bind: (el, part) => {
        const input = el as HTMLInputElement;
        const write = () => {
          const { value } = part.store.get();
          if (input.value !== value) input.value = value;
        };
        write();
        const unsubscribe = part.store.subscribe(write);
        const form = input.form;
        const onSubmit = () => part.api.markSubmitted();
        const onReset = (event: Event) => part.api.reset(event);
        form?.addEventListener("submit", onSubmit, true);
        form?.addEventListener("reset", onReset);
        return () => {
          unsubscribe();
          form?.removeEventListener("submit", onSubmit, true);
          form?.removeEventListener("reset", onReset);
        };
      },
    }),
  }),
  agent: { actions: ["setValue", "clear"] },
});

const Parts = createParts(maskInput, { root: "input" });

type MaskInputProps = Omit<React.ComponentProps<typeof Parts.Root>, "className"> & {
  className?: string;
};

function MaskInput({ className, ...props }: MaskInputProps) {
  return <Parts.Root render={<Input />} className={cn("tabular-nums", className)} {...props} />;
}

function MaskInputGroupInput({ className, ...props }: MaskInputProps) {
  return (
    <Parts.Root render={<InputGroupInput />} className={cn("tabular-nums", className)} {...props} />
  );
}

function MaskInputGroup({ className, ...props }: React.ComponentProps<typeof InputGroup>) {
  return (
    <InputGroup
      className={cn(
        "has-[[data-slot=mask-input]:focus-visible]:border-ring has-[[data-slot=mask-input]:focus-visible]:ring-3 has-[[data-slot=mask-input]:focus-visible]:ring-ring/50",
        className,
      )}
      {...props}
    />
  );
}

export {
  MASK_PATTERNS,
  MaskInput,
  MaskInputGroup,
  MaskInputGroupInput,
  formatMask,
  maskInput,
  unmask,
};
export type {
  MaskInputChangeDetails,
  MaskInputOptions,
  MaskInputProps,
  MaskInputReason,
  MaskOptions,
  MaskPattern,
  MaskPatternKey,
  MaskValidationMode,
};
