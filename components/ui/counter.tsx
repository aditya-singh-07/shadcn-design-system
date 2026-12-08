"use client";

import * as React from "react";
import { announce, definePrimitive, prepareAnnouncements } from "@ui-sdk/core";
import {
  decimalsOf,
  formatNumber,
  formatNumberToParts,
  numberFormatter,
  roundTo,
} from "@ui-sdk/core/number";
import { createParts } from "@ui-sdk/react/primitive";

import { cn } from "@/lib/utils";

type CounterMode = "plain" | "slide";
type CounterDirection = "up" | "down";

type CounterOptions = {
  value: number;
  from?: number;
  mode?: CounterMode;
  locale?: string;
  format?: Intl.NumberFormatOptions;
  prefix?: string;
  suffix?: string;
  duration?: number;
  delay?: number;
  startOnView?: boolean;
  announce?: boolean;
  onComplete?: (value: number) => void;
};

type CounterToken = {
  key: string;
  digit: boolean;
  char: string;
  from: number;
  to: number;
  presence: "stay" | "enter" | "exit";
};

type CounterState = {
  mode: CounterMode;
  label: string;
  display: string;
  sizers: string[];
  tokens: CounterToken[];
  digits: string[];
  direction: CounterDirection | null;
  running: boolean;
};

const ease = (t: number) => 1 - Math.pow(1 - t, 4);
const mod10 = (n: number) => ((n % 10) + 10) % 10;

function settings(options: CounterOptions) {
  return {
    locale: options.locale ?? "en-US",
    format: options.format,
    mode: options.mode ?? "plain",
  };
}

function format(value: number, options: CounterOptions) {
  const { locale, format } = settings(options);
  return formatNumber(value, locale, format);
}

function localeDigits(locale: string) {
  const formatter = numberFormatter(locale, { useGrouping: false });
  return Array.from({ length: 10 }, (_, digit) => formatter.format(digit));
}

function tokensOf(value: number, options: CounterOptions): CounterToken[] {
  const { locale, format } = settings(options);
  const digits = localeDigits(locale);
  const parts = formatNumberToParts(value, locale, format);
  let integers = parts
    .filter((part) => part.type === "integer")
    .reduce((count, part) => count + part.value.length, 0);
  let fractions = 0;
  const seen: Record<string, number> = {};
  const tokens: CounterToken[] = [];

  for (const part of parts) {
    if (part.type === "integer" || part.type === "fraction") {
      for (const char of part.value) {
        const digit = digits.indexOf(char);
        const key = part.type === "integer" ? `i${--integers}` : `f${fractions++}`;
        tokens.push({ key, digit: digit >= 0, char, from: digit, to: digit, presence: "stay" });
      }
      continue;
    }
    const key =
      part.type === "group" ? `g${integers}` : `${part.type}${(seen[part.type] = (seen[part.type] ?? -1) + 1)}`;
    tokens.push({ key, digit: false, char: part.value, from: 0, to: 0, presence: "stay" });
  }
  return tokens;
}

function rolled(previous: Map<string, number>, next: CounterToken[], old: CounterToken[], direction: CounterDirection) {
  const tokens: CounterToken[] = next.map((token) => {
    const start = previous.get(token.key);
    const presence = start === undefined ? "enter" : "stay";
    if (!token.digit) return { ...token, presence };
    const from = start ?? 0;
    const distance = direction === "up" ? mod10(token.to - from) : -mod10(from - token.to);
    return { ...token, from, to: from + distance, presence };
  });

  const kept = new Set(next.map((token) => token.key));
  let anchor = -1;
  for (const token of old) {
    if (kept.has(token.key)) {
      anchor = tokens.findIndex((item) => item.key === token.key);
      continue;
    }
    const from = previous.get(token.key) ?? 0;
    const distance = direction === "up" ? mod10(-from) : -mod10(from);
    tokens.splice(++anchor, 0, { ...token, from, to: token.digit ? from + distance : 0, presence: "exit" });
  }
  return tokens;
}

function labelOf(value: number, options: CounterOptions) {
  return `${options.prefix ?? ""}${format(value, options)}${options.suffix ?? ""}`;
}

function restState(value: number, options: CounterOptions) {
  return {
    display: format(value, options),
    sizers: [format(value, options)],
    tokens: tokensOf(value, options),
    digits: localeDigits(settings(options).locale),
    running: false,
  };
}

const counter = definePrimitive({
  name: "counter",
  options: {
    value: "number",
    from: "number",
    mode: "string",
    locale: "string",
    format: "value",
    prefix: "string",
    suffix: "string",
    duration: "number",
    delay: "number",
    startOnView: "boolean",
    announce: "boolean",
    onComplete: "callback",
  },
  live: ["display"],
  state: (options: CounterOptions): CounterState => ({
    ...restState(options.from ?? options.value, options),
    mode: settings(options).mode,
    label: labelOf(options.value, options),
    direction: null,
  }),
  sync: (options) => ({ mode: settings(options).mode, label: labelOf(options.value, options) }),
  api: (context) => {
    const initial = context.options();
    let current = initial.from ?? initial.value;
    let target = initial.value;
    let started = initial.from === undefined;
    let frame = 0;
    let flight: { tokens: CounterToken[]; progress: number } | null = null;
    let shape = JSON.stringify(settings(initial));

    const surface = () => context.element("value");
    const setProgress = (progress: number) =>
      surface()?.style.setProperty("--counter-progress", String(progress));

    const settle = (value: number, notify: boolean) => {
      cancelAnimationFrame(frame);
      flight = null;
      current = value;
      const options = context.options();
      context.store.set(restState(value, options));
      setProgress(1);
      if (!notify) return;
      if (options.announce) announce(labelOf(value, options));
      options.onComplete?.(value);
    };

    const positions = () => {
      const map = new Map<string, number>();
      const tokens = flight?.tokens ?? context.store.get().tokens;
      const progress = flight?.progress ?? 1;
      for (const token of tokens) {
        if (flight && token.presence === "exit") continue;
        map.set(token.key, token.digit ? mod10(token.from + (token.to - token.from) * progress) : 0);
      }
      return map;
    };

    const run = (to: number) => {
      const options = context.options();
      const from = current;
      const reduced = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      if (from === to || reduced || (options.duration ?? 1200) <= 0) {
        if (from !== to) context.store.set({ direction: to > from ? "up" : "down" });
        settle(to, from !== to);
        return;
      }

      const direction: CounterDirection = to > from ? "up" : "down";
      const slide = settings(options).mode === "slide";
      const duration = options.duration ?? 1200;
      const decimals = Math.max(decimalsOf(from), decimalsOf(to));
      const previous = positions();
      cancelAnimationFrame(frame);

      const tokens = slide
        ? rolled(previous, tokensOf(to, options), context.store.get().tokens, direction)
        : context.store.get().tokens;
      flight = { tokens, progress: 0 };
      context.store.set({
        direction,
        running: true,
        tokens,
        sizers: [format(from, options), format(to, options)],
      });
      setProgress(0);

      const begin = performance.now() + (options.delay ?? 0);
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - begin) / duration));
        const eased = ease(t);
        current = from + (to - from) * eased;
        if (flight) flight.progress = eased;
        if (slide) setProgress(eased);
        else context.store.set({ display: format(roundTo(current, decimals), options) });
        if (t < 1) frame = requestAnimationFrame(step);
        else settle(to, true);
      };
      frame = requestAnimationFrame(step);
    };

    context.onOptions((options) => {
      const next = JSON.stringify(settings(options));
      if (next !== shape) {
        shape = next;
        target = options.value;
        settle(started ? target : current, false);
        return;
      }
      if (options.value === target) return;
      target = options.value;
      if (started) run(target);
    });

    context.onDestroy(() => cancelAnimationFrame(frame));

    const start = () => {
      if (started) return;
      started = true;
      run(target);
    };

    return {
      watch(el: HTMLElement) {
        const options = context.options();
        if (options.announce) prepareAnnouncements(el.ownerDocument);
        if (options.startOnView === false || typeof IntersectionObserver === "undefined") {
          start();
          return;
        }
        const observer = new IntersectionObserver(
          (entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            observer.disconnect();
            start();
          },
          { threshold: 0.4 },
        );
        observer.observe(el);
        return () => observer.disconnect();
      },
      setValue(value: number) {
        target = value;
        started = true;
        run(value);
      },
    };
  },
  slots: (slot) => ({
    root: slot({
      attrs: (state) => ({
        "data-mode": state.mode,
        "data-direction": state.direction ?? undefined,
        "data-running": state.running ? "" : undefined,
      }),
      bind: (el, part) => part.api.watch(el),
    }),
    label: slot<{}, { label: string }>({
      state: (state) => ({ label: state.label }),
    }),
    value: slot<
      {},
      Pick<CounterState, "mode" | "display" | "sizers" | "tokens" | "digits">
    >({
      state: (state) => ({
        mode: state.mode,
        display: state.display,
        sizers: state.sizers,
        tokens: state.tokens,
        digits: state.digits,
      }),
      attrs: () => ({ "aria-hidden": "true" }),
    }),
  }),
  agent: { actions: ["setValue"] },
});

const Parts = createParts(counter, {
  root: "span",
  label: "span",
  value: "span",
});

const presenceClass =
  "data-[presence=enter]:max-w-[calc(var(--counter-progress,1)*1em)] data-[presence=enter]:opacity-(--counter-progress,1) data-[presence=exit]:max-w-[calc((1_-_var(--counter-progress,1))*1em)] data-[presence=exit]:opacity-[calc(1_-_var(--counter-progress,1))]";

function CounterDigit({ token, digits }: { token: CounterToken; digits: string[] }) {
  return (
    <span
      data-slot="counter-digit"
      data-presence={token.presence}
      className={cn("relative inline-flex overflow-hidden", presenceClass)}
      style={{ "--counter-from": token.from, "--counter-to": token.to } as React.CSSProperties}
    >
      <span className="invisible">{token.char}</span>
      <span className="absolute inset-x-0 top-0 flex translate-y-[calc(mod(var(--counter-from)_+_(var(--counter-to)_-_var(--counter-from))_*_var(--counter-progress,1),10)*-100%/11)] flex-col items-center will-change-transform">
        {[...digits, digits[0]].map((digit, index) => (
          <span key={index}>{digit}</span>
        ))}
      </span>
    </span>
  );
}

type CounterProps = Omit<React.ComponentProps<typeof Parts.Root>, "className" | "children"> & {
  className?: string;
};

function Counter({ className, prefix, suffix, ...props }: CounterProps) {
  return (
    <Parts.Root
      prefix={prefix}
      suffix={suffix}
      className={cn("inline-flex items-baseline whitespace-nowrap tabular-nums", className)}
      {...props}
    >
      <Parts.Label className="sr-only">{({ label }) => label}</Parts.Label>
      <Parts.Value className="inline-flex items-baseline select-none">
        {({ mode, display, sizers, tokens, digits }) => (
          <>
            {prefix ? <span data-slot="counter-prefix">{prefix}</span> : null}
            {mode === "plain" ? (
              <span data-slot="counter-number" className="inline-grid justify-items-end *:col-start-1 *:row-start-1">
                {sizers.map((sizer, index) => (
                  <span key={index} className="invisible">
                    {sizer}
                  </span>
                ))}
                <span>{display}</span>
              </span>
            ) : (
              <span data-slot="counter-number" className="inline-flex items-baseline">
                {tokens.map((token) =>
                  token.digit ? (
                    <CounterDigit key={token.key} token={token} digits={digits} />
                  ) : (
                    <span
                      key={token.key}
                      data-presence={token.presence}
                      className={cn("inline-flex overflow-hidden", presenceClass)}
                    >
                      {token.char}
                    </span>
                  ),
                )}
              </span>
            )}
            {suffix ? <span data-slot="counter-suffix">{suffix}</span> : null}
          </>
        )}
      </Parts.Value>
    </Parts.Root>
  );
}

export { Counter, counter };
export type { CounterDirection, CounterMode, CounterOptions };
