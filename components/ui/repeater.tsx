"use client";

import * as React from "react";
import {
  announce,
  createChange,
  createReorder,
  definePrimitive,
  elements,
  keepFocus,
  type ChangeDetails,
  type ReorderDraft,
  type ReorderReason,
} from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";
import { GripVerticalIcon, PlusIcon, Trash2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type RepeaterReason = "add" | "remove" | ReorderReason;

type RepeaterOptions = {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[], details: ChangeDetails<RepeaterReason>) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  itemLabel?: string;
  createKey?: () => string;
};

type RepeaterState = {
  value: string[];
  moving: ReorderDraft | null;
  min: number;
  max: number | null;
  disabled: boolean;
  itemLabel: string;
};

const fieldSelector =
  "input:not([type=hidden]), textarea, select, [role=combobox], [contenteditable=true]";

function defaultKey() {
  return globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
}

// keepFocus only steps in when focus is lost; after an add the Add button keeps it,
// so wait for the new row to render and move focus there ourselves.
function focusWhenRendered(find: () => HTMLElement | null | undefined, from: Element | null) {
  let frames = 0;
  const attempt = () => {
    if (from && from.ownerDocument.activeElement !== from) return;
    const el = find();
    if (el) {
      el.focus();
      return;
    }
    if (frames++ < 10) requestAnimationFrame(attempt);
  };
  requestAnimationFrame(attempt);
}

function canAdd(state: RepeaterState) {
  return !state.disabled && (state.max === null || state.value.length < state.max);
}

function canRemove(state: RepeaterState) {
  return !state.disabled && state.value.length > state.min;
}

const repeater = definePrimitive({
  name: "repeater",
  options: {
    value: "list",
    defaultValue: "list",
    onValueChange: "callback",
    min: "number",
    max: "number",
    disabled: "boolean",
    itemLabel: "string",
    createKey: "value",
  },
  controlled: ["value"],
  state: (options: RepeaterOptions): RepeaterState => ({
    value: options.value ?? options.defaultValue ?? [],
    moving: null,
    min: options.min ?? 0,
    max: options.max ?? null,
    disabled: options.disabled ?? false,
    itemLabel: options.itemLabel ?? "Item",
  }),
  sync: (options) => ({
    ...(options.value === undefined ? {} : { value: options.value }),
    min: options.min ?? 0,
    max: options.max ?? null,
    disabled: options.disabled ?? false,
    itemLabel: options.itemLabel ?? "Item",
  }),
  api: (context) => {
    const change = createChange(context);
    const position = (key: string): number => {
      const state = context.store.get();
      return (state.moving?.order ?? state.value).indexOf(key) + 1;
    };
    const reorder = createReorder(context, {
      slot: "item",
      key: "value",
      draft: "moving",
      set: (value, details) => change("value", value, details),
      disabled: () => context.store.get().disabled,
      label: (key) => `${context.store.get().itemLabel} ${position(key)}`,
    });

    const focusInside = () => {
      const root = context.element("root");
      return !!root && root.contains(root.ownerDocument.activeElement);
    };

    return {
      reorder,
      add(event?: Event) {
        const state = context.store.get();
        if (!canAdd(state)) return false;
        const key = (context.options().createKey ?? defaultKey)();
        const added = change("value", [...state.value, key], { reason: "add", event });
        if (!added) return false;
        announce(`${state.itemLabel} ${state.value.length + 1} added`);
        if (focusInside()) {
          const root = context.element("root");
          focusWhenRendered(() => {
            const item = context.element("item", key);
            return item?.querySelector<HTMLElement>(fieldSelector);
          }, root?.ownerDocument.activeElement ?? null);
        }
        return true;
      },
      remove(key: string, event?: Event) {
        const state = context.store.get();
        if (!canRemove(state)) return false;
        const index = state.value.indexOf(key);
        if (index === -1) return false;
        const removed = change(
          "value",
          state.value.filter((item) => item !== key),
          { reason: "remove", event },
        );
        if (!removed) return false;
        announce(`${state.itemLabel} ${index + 1} removed`);
        if (focusInside()) {
          // The pressed button leaves with its row, so focus the row that takes its place.
          keepFocus(() => {
            const buttons = elements(context, "item-remove").filter((part) => part.key !== key);
            return (buttons[index] ?? buttons.at(-1))?.el ?? context.element("add") ?? undefined;
          });
        }
        return true;
      },
    };
  },
  slots: (slot) => ({
    root: slot({
      role: "group",
      attrs: (state) => ({
        "data-disabled": state.disabled ? "" : undefined,
      }),
    }),
    list: slot<{}, { order: string[] }>({
      role: "list",
      state: (state, part) => ({ order: part.api.reorder.order(state) }),
      attrs: (state) => ({
        "data-empty": state.value.length === 0 ? "" : undefined,
      }),
    }),
    item: slot<{ value: string }, { index: number; count: number; grabbed: boolean }>({
      props: { value: "string" },
      role: "listitem",
      state: (state, part) => ({
        index: part.api.reorder.order(state).indexOf(part.key),
        count: state.value.length,
        grabbed: part.api.reorder.moving(state, part.key),
      }),
      attrs: (state, part) => ({
        "data-grabbed": part.api.reorder.moving(state, part.key) ? "" : undefined,
        "data-dragging": part.api.reorder.dragging(state, part.key) ? "" : undefined,
      }),
      bind: (el, part) => part.api.reorder.bind(el, part),
    }),
    "item-handle": slot<{ value: string }>({
      props: { value: { kind: "string", from: "item", required: true } },
      attrs: (state, part) => {
        const index = part.api.reorder.order(state).indexOf(part.key) + 1;
        return {
          type: "button",
          "aria-label": `Reorder ${state.itemLabel} ${index}`,
          "aria-pressed": String(part.api.reorder.moving(state, part.key)),
          "aria-disabled": state.disabled ? "true" : undefined,
        };
      },
      on: {
        keydown: (event, { api, key }) => {
          api.reorder.keydown(event as KeyboardEvent, key);
        },
        pointerdown: (event, { api, key }) => api.reorder.pointerdown(event as PointerEvent, key),
      },
    }),
    "item-remove": slot<{ value: string }>({
      props: { value: { kind: "string", from: "item", required: true } },
      attrs: (state, part) => {
        const index = part.api.reorder.order(state).indexOf(part.key) + 1;
        return {
          type: "button",
          "aria-label": `Remove ${state.itemLabel} ${index}`,
          "aria-disabled": canRemove(state) ? undefined : "true",
        };
      },
      press: ({ api, key }, event) => {
        api.remove(key, event);
      },
    }),
    add: slot({
      attrs: (state) => ({
        type: "button",
        "aria-disabled": canAdd(state) ? undefined : "true",
      }),
      press: ({ api }, event) => {
        api.add(event);
      },
    }),
  }),
  agent: { actions: ["add", "remove"] },
});

const Parts = createParts(repeater, {
  root: "div",
  list: "div",
  item: "div",
  "item-handle": "button",
  "item-remove": "button",
  add: "button",
});

type PartClassName<T> = Omit<React.ComponentProps<T extends React.ElementType ? T : never>, "className"> & {
  className?: string;
};

// The row's value reaches its handle and remove button from the item around them.
type ItemPartProps<T> = Omit<PartClassName<T>, "value"> & { value?: string };

type ButtonStyleProps = Pick<React.ComponentProps<typeof Button>, "variant" | "size">;

function Repeater({ className, ...props }: PartClassName<typeof Parts.Root>) {
  return (
    <Parts.Root
      className={cn("flex w-full flex-col gap-3 data-disabled:opacity-60", className)}
      {...props}
    />
  );
}

function RepeaterList({ className, ...props }: PartClassName<typeof Parts.List>) {
  return <Parts.List className={cn("flex flex-col gap-2", className)} {...props} />;
}

function RepeaterItem({ className, ...props }: PartClassName<typeof Parts.Item>) {
  return (
    <Parts.Item
      className={cn(
        "group/repeater-item relative flex items-start gap-2 rounded-lg transition-[box-shadow,background-color]",
        "data-grabbed:bg-background data-grabbed:ring-ring/40 data-grabbed:z-10 data-grabbed:shadow-lg data-grabbed:ring-2",
        "data-dragging:transform-[translate(var(--drag-x,0),var(--drag-y,0))] data-dragging:transition-none",
        className,
      )}
      {...props}
    />
  );
}

function RepeaterItemHandle({
  className,
  children,
  ...props
}: ItemPartProps<typeof Parts.ItemHandle>) {
  return (
    <Parts.ItemHandle
      render={<Button variant="ghost" size="icon" />}
      className={cn(
        "text-muted-foreground shrink-0 cursor-grab touch-none active:cursor-grabbing aria-disabled:cursor-not-allowed aria-pressed:bg-accent aria-pressed:text-foreground",
        className,
      )}
      {...(props as PartClassName<typeof Parts.ItemHandle>)}
    >
      {children ?? <GripVerticalIcon aria-hidden="true" />}
    </Parts.ItemHandle>
  );
}

function RepeaterItemRemove({
  className,
  children,
  ...props
}: ItemPartProps<typeof Parts.ItemRemove>) {
  return (
    <Parts.ItemRemove
      render={<Button variant="ghost" size="icon" />}
      className={cn(
        "text-muted-foreground hover:text-destructive shrink-0 aria-disabled:pointer-events-none aria-disabled:opacity-40",
        className,
      )}
      {...(props as PartClassName<typeof Parts.ItemRemove>)}
    >
      {children ?? <Trash2Icon aria-hidden="true" />}
    </Parts.ItemRemove>
  );
}

function RepeaterAdd({
  className,
  children,
  variant = "outline",
  size = "sm",
  ...props
}: PartClassName<typeof Parts.Add> & ButtonStyleProps) {
  return (
    <Parts.Add
      render={<Button variant={variant} size={size} />}
      className={cn("self-start aria-disabled:pointer-events-none aria-disabled:opacity-50", className)}
      {...props}
    >
      {children ?? (
        <>
          <PlusIcon aria-hidden="true" />
          Add item
        </>
      )}
    </Parts.Add>
  );
}

function useRepeaterRows<Row extends { id: string }>(
  initialRows: Row[],
  createRow: (id: string) => Row,
) {
  const [rows, setRows] = React.useState(initialRows);

  const onValueChange = React.useCallback(
    (next: string[]) =>
      setRows((current) => {
        const byId = new Map(current.map((row) => [row.id, row]));
        return next.map((id) => byId.get(id) ?? createRow(id));
      }),
    [createRow],
  );

  const updateRow = React.useCallback(
    (id: string, patch: Partial<Row>) =>
      setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row))),
    [],
  );

  return { rows, setRows, value: rows.map((row) => row.id), onValueChange, updateRow };
}

export {
  Repeater,
  RepeaterAdd,
  RepeaterItem,
  RepeaterItemHandle,
  RepeaterItemRemove,
  RepeaterList,
  repeater,
  useRepeaterRows,
};
export type { RepeaterOptions, RepeaterReason };
