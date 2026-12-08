"use client";

import * as React from "react";
import { bindScrollPicker } from "@ui-sdk/core";
import { Listbox, ListboxItem } from "@ui-sdk/react/listbox";
import {
  TimeInput as TimeInputPrimitive,
  TimeInputSegment as TimeInputSegmentPrimitive,
  createTimeInputController,
} from "@ui-sdk/react/time-input";
import { ClockIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { InputGroup } from "@/components/ui/input-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type WithClassName<T> = Omit<T, "className"> & { className?: string };

type TimeParts = { hour: number; minute: number; second: number };
type TimeGranularity = "minute" | "second";
type TimeColumnType = "hour" | "minute" | "second" | "period";
type TimeOption = { value: string; label: string; disabled: boolean };

const pad = (n: number) => String(n).padStart(2, "0");

function parseTime(value: string | null | undefined): TimeParts | null {
  const match = value?.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (!match) return null;
  return { hour: Number(match[1]), minute: Number(match[2]), second: Number(match[3] ?? 0) };
}

const toSeconds = (t: TimeParts) => t.hour * 3600 + t.minute * 60 + t.second;

function toTimeString(t: TimeParts, granularity: TimeGranularity = "minute") {
  const base = `${pad(t.hour)}:${pad(t.minute)}`;
  return granularity === "second" ? `${base}:${pad(t.second)}` : base;
}

function formatTime(
  value: string | null | undefined,
  { hourCycle = 12, granularity = "minute" }: { hourCycle?: 12 | 24; granularity?: TimeGranularity } = {},
) {
  const t = parseTime(value);
  if (!t) return "";
  const seconds = granularity === "second" ? `:${pad(t.second)}` : "";
  if (hourCycle === 24) return `${pad(t.hour)}:${pad(t.minute)}${seconds}`;
  const hour = t.hour % 12 || 12;
  return `${hour}:${pad(t.minute)}${seconds} ${t.hour < 12 ? "AM" : "PM"}`;
}

function formatDuration(start: string | null | undefined, end: string | null | undefined) {
  const a = parseTime(start);
  const b = parseTime(end);
  if (!a || !b) return "";
  const minutes = Math.round((toSeconds(b) - toSeconds(a)) / 60);
  if (minutes <= 0) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h ? `${h} h` : "", m ? `${m} min` : ""].filter(Boolean).join(" ");
}

function range(step: number) {
  return Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step);
}

type TimePickerContextValue = {
  value: string | null;
  setValue: (value: string | null) => void;
  setPart: (type: TimeColumnType, value: string) => void;
  setNow: () => void;
  clear: () => void;
  options: (type: TimeColumnType) => TimeOption[];
  selected: (type: TimeColumnType) => string | null;
  hourCycle: 12 | 24;
  granularity: TimeGranularity;
  disabled: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
};

const TimePickerContext = React.createContext<TimePickerContextValue | null>(null);

function useTimePicker() {
  const context = React.useContext(TimePickerContext);
  if (!context) throw new Error("useTimePicker must be used within <TimePicker>");
  return context;
}

type TimePickerProps = {
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  hourCycle?: 12 | 24;
  granularity?: TimeGranularity;
  minuteStep?: number;
  secondStep?: number;
  min?: string;
  max?: string;
  disabled?: boolean;
  children?: React.ReactNode;
};

function TimePicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  hourCycle = 12,
  granularity = "minute",
  minuteStep = 1,
  secondStep = 1,
  min,
  max,
  disabled = false,
  children,
}: TimePickerProps) {
  const [innerValue, setInnerValue] = React.useState(defaultValue);
  const [innerOpen, setInnerOpen] = React.useState(defaultOpen);
  const value = valueProp !== undefined ? valueProp : innerValue;
  const open = openProp ?? innerOpen;

  const setValue = React.useCallback(
    (next: string | null) => {
      if (valueProp === undefined) setInnerValue(next);
      onValueChange?.(next);
    },
    [valueProp, onValueChange],
  );

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInnerOpen(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );

  const context = React.useMemo<TimePickerContextValue>(() => {
    const minSec = min ? toSeconds(parseTime(min)!) : 0;
    const maxSec = max ? toSeconds(parseTime(max)!) : 86399;
    const minutes = range(minuteStep);
    const seconds = granularity === "second" ? range(secondStep) : [0];
    const inRange = (sec: number) => sec >= minSec && sec <= maxSec;
    const hourEnabled = (h: number) =>
      minutes.some((m) => seconds.some((s) => inRange(h * 3600 + m * 60 + s)));
    const minuteEnabled = (h: number, m: number) =>
      seconds.some((s) => inRange(h * 3600 + m * 60 + s));

    const current = parseTime(value);
    const base = current ?? parseTime(min) ?? { hour: 0, minute: 0, second: 0 };
    const pm = base.hour >= 12;

    const snap = (t: TimeParts): TimeParts => {
      const target = toSeconds(t);
      let best: TimeParts | null = null;
      let bestDiff = Infinity;
      for (let h = 0; h < 24; h++) {
        for (const m of minutes) {
          for (const s of seconds) {
            const sec = h * 3600 + m * 60 + s;
            if (!inRange(sec)) continue;
            const diff = Math.abs(sec - target);
            if (diff < bestDiff) {
              bestDiff = diff;
              best = { hour: h, minute: m, second: s };
            }
          }
        }
      }
      return best ?? t;
    };

    const commit = (t: TimeParts) => setValue(toTimeString(snap(t), granularity));

    return {
      value,
      setValue,
      hourCycle,
      granularity,
      disabled,
      open,
      setOpen,
      clear: () => setValue(null),
      setNow: () => {
        const now = new Date();
        const minute = Math.round(now.getMinutes() / minuteStep) * minuteStep;
        const total = now.getHours() * 60 + minute;
        commit({
          hour: Math.floor(total / 60) % 24,
          minute: total % 60,
          second: granularity === "second" ? Math.floor(now.getSeconds() / secondStep) * secondStep : 0,
        });
      },
      setPart: (type, next) => {
        const t = { ...base };
        const n = Number(next);
        if (type === "hour") t.hour = hourCycle === 12 ? (n % 12) + (pm ? 12 : 0) : n;
        if (type === "minute") t.minute = n;
        if (type === "second") t.second = n;
        if (type === "period") t.hour = (t.hour % 12) + (next === "PM" ? 12 : 0);
        commit(t);
      },
      selected: (type) => {
        if (!current) return null;
        if (type === "hour") return String(hourCycle === 12 ? current.hour % 12 || 12 : current.hour);
        if (type === "minute") return pad(current.minute);
        if (type === "second") return pad(current.second);
        return current.hour < 12 ? "AM" : "PM";
      },
      options: (type) => {
        if (type === "hour") {
          if (hourCycle === 24) {
            return Array.from({ length: 24 }, (_, h) => ({
              value: String(h),
              label: pad(h),
              disabled: !hourEnabled(h),
            }));
          }
          return [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((h) => ({
            value: String(h),
            label: pad(h),
            disabled: !hourEnabled((h % 12) + (pm ? 12 : 0)),
          }));
        }
        if (type === "minute") {
          return minutes.map((m) => ({
            value: pad(m),
            label: pad(m),
            disabled: !minuteEnabled(base.hour, m),
          }));
        }
        if (type === "second") {
          return seconds.map((s) => ({
            value: pad(s),
            label: pad(s),
            disabled: !inRange(base.hour * 3600 + base.minute * 60 + s),
          }));
        }
        return ["AM", "PM"].map((p) => ({
          value: p,
          label: p,
          disabled: !Array.from({ length: 12 }, (_, i) => i + (p === "PM" ? 12 : 0)).some(hourEnabled),
        }));
      },
    };
  }, [value, setValue, open, setOpen, hourCycle, granularity, minuteStep, secondStep, min, max, disabled]);

  return (
    <TimePickerContext.Provider value={context}>
      <Popover open={open} onOpenChange={setOpen}>
        {children}
      </Popover>
    </TimePickerContext.Provider>
  );
}

type TimePickerTriggerProps = React.ComponentProps<typeof Button> & {
  placeholder?: string;
  format?: (value: string) => React.ReactNode;
};

function TimePickerTrigger({
  className,
  children,
  placeholder = "Pick a time",
  format,
  variant = "outline",
  ...props
}: TimePickerTriggerProps) {
  const { value, hourCycle, granularity, disabled } = useTimePicker();
  const label = value ? (format ? format(value) : formatTime(value, { hourCycle, granularity })) : null;

  return (
    <PopoverTrigger asChild>
      <Button
        data-slot="time-picker-trigger"
        data-empty={value ? undefined : ""}
        variant={variant}
        disabled={disabled}
        className={cn(
          "justify-start font-normal tabular-nums data-empty:text-muted-foreground",
          className,
        )}
        {...props}
      >
        {children ?? (
          <>
            <ClockIcon aria-hidden="true" className="text-muted-foreground" />
            {label ?? placeholder}
          </>
        )}
      </Button>
    </PopoverTrigger>
  );
}

function TimePickerContent({
  className,
  children,
  align = "start",
  ...props
}: React.ComponentProps<typeof PopoverContent>) {
  return (
    <PopoverContent
      data-slot="time-picker-content"
      align={align}
      className={cn("w-auto gap-0 p-0", className)}
      {...props}
    >
      {children ?? <TimePickerColumns />}
    </PopoverContent>
  );
}

function TimePickerColumns({ className, children, ...props }: React.ComponentProps<"div">) {
  const { hourCycle, granularity } = useTimePicker();

  return (
    <div
      data-slot="time-picker-columns"
      className={cn(
        "relative isolate flex justify-center gap-1 p-2 [--time-picker-height:--spacing(48)] [--time-picker-row:--spacing(8)]",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="bg-muted pointer-events-none absolute inset-x-2 top-1/2 -z-10 h-(--time-picker-row) -translate-y-1/2 rounded-md"
      />
      {children ?? (
        <>
          <TimePickerColumn type="hour" />
          <TimePickerColumn type="minute" />
          {granularity === "second" && <TimePickerColumn type="second" />}
          {hourCycle === 12 && <TimePickerColumn type="period" />}
        </>
      )}
    </div>
  );
}

const columnLabels: Record<TimeColumnType, string> = {
  hour: "Hours",
  minute: "Minutes",
  second: "Seconds",
  period: "AM/PM",
};

type TimePickerColumnProps = WithClassName<
  Omit<React.ComponentProps<typeof Listbox>, "value" | "defaultValue" | "onValueChange" | "children">
> & {
  type: TimeColumnType;
  itemClassName?: string;
};

function TimePickerColumn({ type, className, itemClassName, ...props }: TimePickerColumnProps) {
  const { options, selected, setPart, disabled } = useTimePicker();
  const list = React.useRef<HTMLDivElement>(null);
  const items = options(type);
  const value = selected(type);

  const select = React.useEffectEvent((index: number) => {
    const option = items[index];
    if (option && !option.disabled && option.value !== value) setPart(type, option.value);
  });

  React.useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    // bindScrollPicker only follows later selections, so start with the selected option centered,
    // waiting for styles when the list can't scroll yet (first paint in dev, closed popovers).
    const index = items.findIndex((option) => option.value === value);
    const center = () => {
      const option = el.querySelectorAll<HTMLElement>('[role="option"]')[index];
      if (!option) return true;
      if (el.scrollHeight <= el.clientHeight) return false;
      el.scrollTop = option.offsetTop - (el.clientHeight - option.offsetHeight) / 2;
      return true;
    };
    const observer = new ResizeObserver(() => center() && observer.disconnect());
    if (!center()) observer.observe(el);
    const unbind = bindScrollPicker(el, { onSelect: (index) => select(index) });
    return () => {
      observer.disconnect();
      unbind();
    };
  }, []);

  return (
    <Listbox
      ref={list}
      aria-label={columnLabels[type]}
      keepInView={false}
      disabled={disabled}
      value={value}
      onValueChange={(next) => {
        if (typeof next === "string") setPart(type, next);
      }}
      className={cn(
        "relative h-(--time-picker-height) w-12 snap-y snap-mandatory overflow-y-auto overscroll-contain py-[calc((var(--time-picker-height)-var(--time-picker-row))/2)] outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        "mask-[linear-gradient(to_bottom,transparent,black_35%,black_65%,transparent)]",
        className,
      )}
      {...props}
    >
      {items.map((option) => (
        <ListboxItem
          key={option.value}
          value={option.value}
          disabled={option.disabled}
          className={cn(
            "text-muted-foreground flex h-(--time-picker-row) cursor-default snap-center items-center justify-center rounded-md text-sm tabular-nums outline-none select-none",
            "opacity-[calc(1-max(var(--picker-offset,0),calc(var(--picker-offset,0)*-1))*0.18)]",
            "hover:text-foreground aria-selected:text-foreground aria-selected:font-medium focus-visible:ring-ring/50 focus-visible:ring-2",
            "data-disabled:text-muted-foreground/40 data-disabled:line-through data-disabled:hover:text-muted-foreground/40",
            itemClassName,
          )}
        >
          {option.label}
        </ListboxItem>
      ))}
    </Listbox>
  );
}

function TimePickerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="time-picker-footer"
      className={cn("flex items-center gap-2 border-t p-2", className)}
      {...props}
    />
  );
}

type TimeInputProps = WithClassName<React.ComponentProps<typeof TimeInputPrimitive>> & {
  segmentClassName?: string;
};

function TimeInput({ className, segmentClassName, children, ...props }: TimeInputProps) {
  return (
    <TimeInputPrimitive
      className={cn(
        "border-input dark:bg-input/30 flex h-8 w-full min-w-0 cursor-text items-center rounded-lg border bg-transparent px-2.5 text-base tabular-nums transition-colors md:text-sm",
        "focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-3",
        "data-invalid:border-destructive data-invalid:ring-destructive/20 dark:data-invalid:ring-destructive/40 data-invalid:ring-3",
        "data-disabled:bg-input/50 dark:data-disabled:bg-input/80 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        "in-data-[slot=input-group]:h-full in-data-[slot=input-group]:flex-1 in-data-[slot=input-group]:border-0 in-data-[slot=input-group]:bg-transparent in-data-[slot=input-group]:ps-1.5 in-data-[slot=input-group]:ring-0 in-data-[slot=input-group]:focus-within:ring-0 in-data-[slot=input-group]:data-invalid:ring-0 dark:in-data-[slot=input-group]:bg-transparent",
        className,
      )}
      {...props}
    >
      {children ??
        ((state) =>
          state.segments.map((segment) => (
            <TimeInputSegment key={segment.key} segment={segment} className={segmentClassName} />
          )))}
    </TimeInputPrimitive>
  );
}

function TimeInputSegment({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof TimeInputSegmentPrimitive>>) {
  return (
    <TimeInputSegmentPrimitive
      className={cn(
        "data-[type=literal]:text-muted-foreground data-[type=literal]:px-px data-[type=literal]:whitespace-pre",
        "not-data-[type=literal]:h-5.5 not-data-[type=literal]:w-[calc(2ch+4px)] not-data-[type=literal]:rounded-sm not-data-[type=literal]:bg-transparent not-data-[type=literal]:px-0.5 not-data-[type=literal]:text-center not-data-[type=literal]:caret-transparent not-data-[type=literal]:outline-none",
        "data-[type=dayPeriod]:ms-1 data-[type=dayPeriod]:w-[calc(2.6ch+4px)]",
        "placeholder:text-muted-foreground selection:bg-transparent",
        "focus:bg-primary focus:text-primary-foreground focus:placeholder:text-primary-foreground",
        "data-disabled:cursor-not-allowed",
        className,
      )}
      {...props}
    />
  );
}

function TimeInputGroup({ className, ...props }: React.ComponentProps<typeof InputGroup>) {
  return (
    <InputGroup
      className={cn(
        "has-[[data-slot=time-input]:focus-within]:border-ring has-[[data-slot=time-input]:focus-within]:ring-ring/50 has-[[data-slot=time-input]:focus-within]:ring-3",
        "has-[[data-slot=time-input][data-invalid]]:border-destructive has-[[data-slot=time-input][data-invalid]]:ring-destructive/20 has-[[data-slot=time-input][data-invalid]]:ring-3",
        "has-[[data-slot=time-input][data-disabled]]:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export {
  TimeInput,
  TimeInputGroup,
  TimeInputSegment,
  TimePicker,
  TimePickerColumn,
  TimePickerColumns,
  TimePickerContent,
  TimePickerFooter,
  TimePickerTrigger,
  createTimeInputController,
  formatDuration,
  formatTime,
  parseTime,
  useTimePicker,
};
export type { TimeColumnType, TimeGranularity, TimeInputProps, TimePickerProps };
