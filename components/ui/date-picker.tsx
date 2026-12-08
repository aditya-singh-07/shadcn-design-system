"use client";

import * as React from "react";
import {
  CalendarDay as CalendarDayPrimitive,
  CalendarGrid as CalendarGridPrimitive,
  CalendarHeading as CalendarHeadingPrimitive,
  CalendarMonthSelect as CalendarMonthSelectPrimitive,
  CalendarNext as CalendarNextPrimitive,
  CalendarPrevious as CalendarPreviousPrimitive,
  CalendarWeekday as CalendarWeekdayPrimitive,
  CalendarWeekdays as CalendarWeekdaysPrimitive,
  CalendarWeeks as CalendarWeeksPrimitive,
  CalendarYearSelect as CalendarYearSelectPrimitive,
  DatePicker as DatePickerPrimitive,
  DatePickerClear as DatePickerClearPrimitive,
  DatePickerContent as DatePickerContentPrimitive,
  DatePickerHint as DatePickerHintPrimitive,
  DatePickerInput as DatePickerInputPrimitive,
  DatePickerPreset as DatePickerPresetPrimitive,
  DatePickerTrigger as DatePickerTriggerPrimitive,
  createDatePickerController,
  type DateMatchers,
  type DatePickerState,
  type DatePickerValue as DatePickerSelection,
} from "@ui-sdk/react/date-picker";
import {
  Field as FieldPrimitive,
  FieldDescription as FieldDescriptionPrimitive,
  FieldError as FieldErrorPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field";
import { type VariantProps } from "class-variance-authority";
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";

type WithClassName<T> = Omit<T, "className"> & { className?: string };

type DatePickerContextValue = {
  state: DatePickerState;
  months: number;
  locale: string;
};

const DatePickerContext = React.createContext<DatePickerContextValue | null>(null);

function useDatePicker() {
  const context = React.useContext(DatePickerContext);
  if (!context) throw new Error("Date picker parts must be used inside <DatePicker>.");
  return context;
}

function parseISODate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function toISODate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function formatISODate(
  value: string,
  locale = "en-US",
  options: Intl.DateTimeFormatOptions = { dateStyle: "long" },
) {
  return new Intl.DateTimeFormat(locale, options).format(parseISODate(value));
}

type DatePickerProps = WithClassName<React.ComponentProps<typeof DatePickerPrimitive>> & {
  children?: React.ReactNode;
};

function DatePicker({
  className,
  children,
  months = 1,
  locale = "en-US",
  ...props
}: DatePickerProps) {
  return (
    <DatePickerPrimitive
      months={months}
      locale={locale}
      className={cn("group/date-picker relative", className)}
      {...props}
    >
      {(state) => (
        <DatePickerContext.Provider value={{ state, months, locale }}>
          {children}
        </DatePickerContext.Provider>
      )}
    </DatePickerPrimitive>
  );
}

type DatePickerTriggerProps = WithClassName<
  React.ComponentProps<typeof DatePickerTriggerPrimitive>
> &
  VariantProps<typeof buttonVariants>;

function DatePickerTrigger({
  className,
  variant = "outline",
  size = "default",
  ...props
}: DatePickerTriggerProps) {
  return (
    <DatePickerTriggerPrimitive
      type="button"
      data-variant={variant}
      data-size={size}
      className={cn(
        buttonVariants({ variant, size }),
        "data-open:bg-muted data-open:text-foreground",
        variant === "outline" && "dark:data-open:bg-input/50",
        className,
      )}
      {...props}
    />
  );
}

type DatePickerValueProps = Omit<React.ComponentProps<"span">, "children"> & {
  placeholder?: React.ReactNode;
  format?: Intl.DateTimeFormatOptions;
  separator?: string;
};

function DatePickerValue({
  className,
  placeholder = "Pick a date",
  format,
  separator = " - ",
  ...props
}: DatePickerValueProps) {
  const { state, locale } = useDatePicker();
  const value = state.value;
  const empty = value === null;
  const text = empty
    ? placeholder
    : Array.isArray(value)
      ? value.map((date) => formatISODate(date, locale, format)).join(separator)
      : formatISODate(value, locale, format);

  return (
    <span
      data-slot="date-picker-value"
      data-empty={empty || undefined}
      className={cn("truncate data-empty:text-muted-foreground", className)}
      {...props}
    >
      {text}
    </span>
  );
}

function DatePickerControl({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="date-picker-control"
      className={cn(
        "relative flex h-8 w-full min-w-0 items-center gap-1 rounded-lg border border-input pr-1 transition-colors outline-none dark:bg-input/30",
        "has-[[data-slot=date-picker-input]:focus-visible]:border-ring has-[[data-slot=date-picker-input]:focus-visible]:ring-3 has-[[data-slot=date-picker-input]:focus-visible]:ring-ring/50",
        "has-[[data-slot=date-picker-input][data-invalid]]:border-destructive has-[[data-slot=date-picker-input][data-invalid]]:ring-3 has-[[data-slot=date-picker-input][data-invalid]]:ring-destructive/20 dark:has-[[data-slot=date-picker-input][data-invalid]]:ring-destructive/40",
        "group-data-disabled/date-picker:bg-input/50 group-data-disabled/date-picker:opacity-50 dark:group-data-disabled/date-picker:bg-input/80",
        className,
      )}
      {...props}
    />
  );
}

function DatePickerInput({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof DatePickerInputPrimitive>>) {
  return (
    <DatePickerInputPrimitive
      className={cn(
        "h-full w-full min-w-0 flex-1 bg-transparent px-2.5 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-sm",
        className,
      )}
      {...props}
    />
  );
}

function DatePickerSeparator({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      data-slot="date-picker-separator"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

function DatePickerHint({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof DatePickerHintPrimitive>>) {
  return (
    <DatePickerHintPrimitive
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

function DatePickerClear({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof DatePickerClearPrimitive>>) {
  return (
    <DatePickerClearPrimitive
      type="button"
      className={cn(
        buttonVariants({ variant: "ghost", size: "icon-xs" }),
        "text-muted-foreground data-empty:hidden",
        className,
      )}
      {...props}
    />
  );
}

function DatePickerPreset({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof DatePickerPresetPrimitive>>) {
  return (
    <DatePickerPresetPrimitive
      type="button"
      className={cn(
        buttonVariants({ variant: "ghost", size: "sm" }),
        "justify-start font-normal data-selected:bg-muted data-selected:font-medium data-selected:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

function DatePickerContent({
  className,
  children,
  align = "start",
  sideOffset = 4,
  collisionPadding = 8,
  ...props
}: WithClassName<React.ComponentProps<typeof DatePickerContentPrimitive>>) {
  return (
    <DatePickerContentPrimitive
      align={align}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      className={cn(
        "z-50 flex max-h-(--available-height) w-auto origin-(--transform-origin) gap-2 overflow-y-auto rounded-lg bg-popover p-2 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden",
        "transition-[opacity,scale] duration-100 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0",
        className,
      )}
      {...props}
    >
      {children ?? <DatePickerCalendar />}
    </DatePickerContentPrimitive>
  );
}

const calendarStepClassName = cn(
  buttonVariants({ variant: "ghost", size: "icon" }),
  "size-(--cell-size) p-0 select-none data-disabled:pointer-events-none data-disabled:opacity-50 rtl:[&>svg]:rotate-180",
);

const calendarSelectClassName = cn(
  "h-(--cell-size) appearance-none rounded-(--cell-radius) bg-transparent pr-6 pl-2 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:opacity-50",
  "[&>option]:bg-popover [&>option]:text-popover-foreground",
);

function CalendarSelect({ children }: { children: React.ReactNode }) {
  return (
    <span data-slot="date-picker-select" className="relative inline-flex items-center">
      {children}
      <ChevronDownIcon
        aria-hidden="true"
        className="pointer-events-none absolute right-1.5 size-3.5 text-muted-foreground"
      />
    </span>
  );
}

function DatePickerGrid({
  className,
  offset = 0,
  showCaption = true,
  ...props
}: WithClassName<
  Omit<React.ComponentProps<typeof CalendarGridPrimitive>, "children">
> & { showCaption?: boolean }) {
  return (
    <CalendarGridPrimitive
      offset={offset}
      className={cn("border-separate border-spacing-x-0 border-spacing-y-1", className)}
      {...props}
    >
      {(grid) => (
        <>
          {showCaption && (
            <caption
              aria-hidden="true"
              className="h-(--cell-size) pb-3 text-sm leading-(--cell-size) font-medium select-none"
            >
              {grid.label}
            </caption>
          )}
          <CalendarWeekdaysPrimitive>
            {(index) => (
              <CalendarWeekdayPrimitive
                index={index}
                className="w-(--cell-size) pb-1 text-[0.8rem] font-normal text-muted-foreground select-none"
              />
            )}
          </CalendarWeekdaysPrimitive>
          <CalendarWeeksPrimitive>
            {(cell) => <DatePickerDay value={cell.date} />}
          </CalendarWeeksPrimitive>
        </>
      )}
    </CalendarGridPrimitive>
  );
}

function DatePickerDay({
  className,
  ...props
}: WithClassName<Omit<React.ComponentProps<typeof CalendarDayPrimitive>, "children">>) {
  return (
    <CalendarDayPrimitive
      className={cn(
        "group/day relative size-(--cell-size) cursor-pointer p-0 text-center text-sm outline-none select-none",
        "data-range-middle:bg-muted data-preview:bg-muted",
        "data-range-start:rounded-l-(--cell-radius) data-range-start:bg-muted data-range-end:rounded-r-(--cell-radius) data-range-end:bg-muted",
        "first:data-preview:rounded-l-(--cell-radius) first:data-range-middle:rounded-l-(--cell-radius) last:data-preview:rounded-r-(--cell-radius) last:data-range-middle:rounded-r-(--cell-radius)",
        "data-disabled:cursor-default data-outside:data-range-middle:bg-muted/50",
        className,
      )}
      {...props}
    >
      {(day) => {
        const filled = day.rangeStart || day.rangeEnd || (day.selected && !day.inRange);
        return (
          <span
            className={cn(
              "flex size-(--cell-size) items-center justify-center rounded-(--cell-radius) leading-none transition-colors",
              "group-focus-visible/day:ring-3 group-focus-visible/day:ring-ring/50",
              !filled && !day.disabled && "group-hover/day:bg-muted group-hover/day:text-foreground",
              day.today && !filled && !day.inRange && "bg-muted text-foreground",
              day.outside && !filled && "text-muted-foreground",
              day.disabled && !filled && "text-muted-foreground opacity-50",
              day.unavailable && "line-through",
              filled && "bg-primary text-primary-foreground",
            )}
          >
            {day.label}
          </span>
        );
      }}
    </CalendarDayPrimitive>
  );
}

type DatePickerCalendarProps = React.ComponentProps<"div"> & {
  captionLayout?: "label" | "dropdown";
};

function DatePickerCalendar({
  className,
  captionLayout = "label",
  ...props
}: DatePickerCalendarProps) {
  const { months } = useDatePicker();
  const dropdown = captionLayout === "dropdown";

  return (
    <div
      data-slot="date-picker-calendar"
      className={cn(
        "relative mx-auto flex w-fit flex-col gap-2 [--cell-radius:var(--radius-md)] [--cell-size:--spacing(8)]",
        className,
      )}
      {...props}
    >
      <CalendarHeadingPrimitive className="sr-only" />
      <div
        data-slot="date-picker-nav"
        className={cn(
          "flex h-(--cell-size) w-full items-center justify-between gap-1",
          !dropdown && "absolute inset-x-0 top-0 z-10",
        )}
      >
        <CalendarPreviousPrimitive className={calendarStepClassName}>
          <ChevronLeftIcon aria-hidden="true" />
        </CalendarPreviousPrimitive>
        {dropdown && (
          <div className="flex items-center justify-center gap-1.5">
            <CalendarSelect>
              <CalendarMonthSelectPrimitive className={calendarSelectClassName} />
            </CalendarSelect>
            <CalendarSelect>
              <CalendarYearSelectPrimitive className={calendarSelectClassName} />
            </CalendarSelect>
          </div>
        )}
        <CalendarNextPrimitive className={calendarStepClassName}>
          <ChevronRightIcon aria-hidden="true" />
        </CalendarNextPrimitive>
      </div>
      <div className="flex flex-col items-center gap-4 md:flex-row md:items-start">
        {Array.from({ length: months }, (_, offset) => (
          <DatePickerGrid key={offset} offset={offset} showCaption={!dropdown} />
        ))}
      </div>
    </div>
  );
}

function DatePickerField({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof FieldPrimitive>>) {
  return <FieldPrimitive render={<Field className={className} />} {...props} />;
}

function DatePickerLabel({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof FieldLabelPrimitive>>) {
  return <FieldLabelPrimitive render={<FieldLabel className={className} />} {...props} />;
}

function DatePickerDescription({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof FieldDescriptionPrimitive>>) {
  return (
    <FieldDescriptionPrimitive render={<FieldDescription className={className} />} {...props} />
  );
}

function DatePickerError({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof FieldErrorPrimitive>>) {
  return <FieldErrorPrimitive render={<FieldError className={className} />} {...props} />;
}

export {
  DatePicker,
  DatePickerCalendar,
  DatePickerClear,
  DatePickerContent,
  DatePickerControl,
  DatePickerDay,
  DatePickerDescription,
  DatePickerError,
  DatePickerField,
  DatePickerGrid,
  DatePickerHint,
  DatePickerInput,
  DatePickerLabel,
  DatePickerPreset,
  DatePickerSeparator,
  DatePickerTrigger,
  DatePickerValue,
  createDatePickerController,
  formatISODate,
  parseISODate,
  toISODate,
  useDatePicker,
  type DateMatchers,
  type DatePickerSelection,
};
