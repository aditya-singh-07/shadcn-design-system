"use client";

import * as React from "react";
import {
  createChange,
  createReorder,
  createRovingFocus,
  createTreeReorder,
  definePrimitive,
  reorderMessage,
  treeReorderMessage,
  type ChangeDetails,
  type ReorderDraft,
  type ReorderMessage,
  type ReorderReason,
  type TreePlace,
  type TreeReorderDraft,
  type TreeReorderMessage,
  type TreeReorderReason,
  type TreeReorderRow,
} from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";
import { GripVerticalIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SortableOrientation = "vertical" | "horizontal" | "grid";
type SortableMoveTarget = "first" | "last" | "previous" | "next";

type SortableOptions = {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[], details: ChangeDetails<ReorderReason>) => void;
  orientation?: SortableOrientation;
  handle?: boolean;
  disabled?: boolean;
  preview?: boolean;
  animate?: boolean;
  getGroup?: (value: string) => string[];
  getItemLabel?: (value: string) => string | undefined;
  getMessage?: (message: ReorderMessage) => string;
};

type SortableState = {
  value: string[];
  moving: ReorderDraft | null;
  focused: string | null;
  orientation: SortableOrientation;
  handle: boolean;
  disabled: boolean;
  preview: boolean;
  animate: boolean;
};

type SortableItemProps = { value: string; disabled?: boolean };

const instructions =
  "Press Space or Enter to pick up. Use the arrow keys to move, Home or End to jump to an end. Press Space or Enter to drop, or Escape to cancel.";

const treeInstructions =
  "Press Space or Enter to pick up. Use Up and Down to move, Left and Right to change the level. Press Space or Enter to drop, or Escape to cancel.";

function prefersReducedMotion() {
  return globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

// FLIP: measure before the framework moves the node, then animate from there.
// The new layout may land a frame later, so look twice before giving up.
function bindLayoutAnimation(
  el: HTMLElement,
  subscribe: (listener: () => void) => () => void,
  read: () => { order: unknown; skip: boolean },
) {
  let last = read().order;
  let frame = 0;
  const unsubscribe = subscribe(() => {
    const { order, skip } = read();
    if (order === last) return;
    last = order;
    if (skip || prefersReducedMotion() || !el.isConnected) return;
    const first = el.getBoundingClientRect();
    let tries = 0;
    cancelAnimationFrame(frame);
    const check = () => {
      const next = el.getBoundingClientRect();
      const dx = first.left - next.left;
      const dy = first.top - next.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) {
        if (tries++ < 2) frame = requestAnimationFrame(check);
        return;
      }
      el.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0 0" }], {
        duration: 200,
        easing: "cubic-bezier(0.2, 0, 0, 1)",
      });
    };
    frame = requestAnimationFrame(check);
  });
  return () => {
    cancelAnimationFrame(frame);
    unsubscribe();
  };
}

const sortable = definePrimitive({
  name: "sortable",
  options: {
    value: "list",
    defaultValue: "list",
    onValueChange: "callback",
    orientation: "string",
    handle: "boolean",
    disabled: "boolean",
    preview: "boolean",
    animate: "boolean",
    getGroup: "callback",
    getItemLabel: "callback",
    getMessage: "callback",
  },
  controlled: ["value"],
  state: (options: SortableOptions): SortableState => ({
    value: options.value ?? options.defaultValue ?? [],
    moving: null,
    focused: null,
    orientation: options.orientation ?? "vertical",
    handle: options.handle ?? false,
    disabled: options.disabled ?? false,
    preview: options.preview ?? false,
    animate: options.animate ?? true,
  }),
  sync: (options) => ({
    ...(options.value === undefined ? {} : { value: options.value }),
    orientation: options.orientation ?? "vertical",
    handle: options.handle ?? false,
    disabled: options.disabled ?? false,
    animate: options.animate ?? true,
  }),
  api: (context) => {
    const change = createChange(context);
    const store = context.store;
    const reorder = createReorder<SortableState, SortableItemProps>(context, {
      slot: "item",
      key: "value",
      draft: "moving",
      set: (value, details) => change("value", value, details),
      orientation: () => store.get().orientation,
      group: (key) => context.options().getGroup?.(key) ?? [key],
      preview: context.options().preview ?? false,
      createAutoScroll: { edge: 48, speed: 14 },
      disabled: (item) => store.get().disabled || !!item.props.disabled,
      label: (key) => context.options().getItemLabel?.(key),
      message: (message) => context.options().getMessage?.(message) ?? reorderMessage(message),
    });
    const roving = createRovingFocus<SortableState, SortableItemProps>(context, {
      slot: "item",
      key: "focused",
      orientation: () => {
        const orientation = store.get().orientation;
        return orientation === "grid" ? "both" : orientation;
      },
      focusable: () => !store.get().handle,
    });
    const labelOf = (key: string, state: SortableState) =>
      context.options().getItemLabel?.(key) ?? `item ${reorder.order(state).indexOf(key) + 1}`;

    const itemDisabled = (key: string) =>
      !!roving.items().find((item) => item.key === key)?.props.disabled;

    return {
      reorder,
      roving,
      labelOf,
      itemDisabled,
      move(key: string, to: SortableMoveTarget | number) {
        const order = reorder.order(store.get());
        const index = order.indexOf(key);
        if (index === -1) return false;
        const target =
          typeof to === "number"
            ? to
            : { first: 0, last: order.length - 1, previous: index - 1, next: index + 1 }[to];
        if (target < 0 || target >= order.length || target === index) return false;
        return reorder.move(key, target);
      },
    };
  },
  slots: (slot) => ({
    root: slot({
      attrs: (state) => ({
        "data-orientation": state.orientation,
        "data-disabled": state.disabled ? "" : undefined,
      }),
    }),
    content: slot<{}, { order: string[] }>({
      role: (state) => (state.handle ? "list" : "listbox"),
      roles: ["list", "listbox"],
      keys: { none: "Each item handles its own keys." },
      state: (state, part) => ({ order: part.api.reorder.order(state) }),
      attrs: (state) => ({
        "aria-roledescription": "sortable list",
        "aria-orientation":
          !state.handle && state.orientation === "horizontal" ? "horizontal" : undefined,
        "data-orientation": state.orientation,
        "data-moving": state.moving ? "" : undefined,
      }),
    }),
    item: slot<SortableItemProps, { index: number; count: number; grabbed: boolean; dragging: boolean }>({
      props: { value: "string", disabled: "boolean" },
      role: (state) => (state.handle ? "listitem" : "option"),
      roles: ["listitem", "option"],
      focus: (state) => (state.handle ? { none: "The item's handle takes focus." } : "roving"),
      press: { none: "Space and Enter pick the item up from keydown." },
      state: (state, part) => ({
        index: part.api.reorder.order(state).indexOf(part.key),
        count: state.value.length,
        grabbed: part.api.reorder.moving(state, part.key),
        dragging: part.api.reorder.dragging(state, part.key),
      }),
      attrs: (state, part) => {
        const grabbed = part.api.reorder.moving(state, part.key);
        const dragging = part.api.reorder.dragging(state, part.key);
        const disabled = state.disabled || !!part.props.disabled;
        return {
          "aria-roledescription": "sortable item",
          ...(state.handle
            ? {}
            : {
                tabindex: part.api.roving.tabIndex(state, part),
                "aria-selected": String(grabbed),
                "aria-describedby": `${part.id}-instructions`,
                "aria-disabled": disabled ? "true" : undefined,
              }),
          "data-orientation": state.orientation,
          "data-grabbed": grabbed ? "" : undefined,
          "data-dragging": dragging && !state.preview ? "" : undefined,
          "data-placeholder": dragging && state.preview ? "" : undefined,
          "data-disabled": disabled ? "" : undefined,
          "data-handle": state.handle ? "" : undefined,
        };
      },
      on: {
        keydown: (event, { el, api, key, store }) => {
          if (store.get().handle || event.target !== el) return;
          if (!api.reorder.keydown(event, key)) api.roving.keydown(event, el!);
        },
        pointerdown: (event, { api, key, store }) => {
          if (store.get().handle) return;
          api.reorder.pointerdown(event, key);
        },
      },
      bind: (el, part) => {
        const cleanups = [
          part.api.roving.bind(el, part),
          part.api.reorder.bind(el, part),
          bindLayoutAnimation(el, part.store.subscribe, () => {
            const state = part.store.get();
            return {
              order: part.api.reorder.order(state),
              skip: !state.animate || part.api.reorder.dragging(state, part.key),
            };
          }),
        ];
        return () => cleanups.forEach((cleanup) => cleanup());
      },
    }),
    "item-handle": slot<{ value: string }>({
      props: { value: { kind: "string", from: "item", required: true } },
      role: "button",
      focus: "native",
      press: { none: "Space and Enter pick the item up from keydown." },
      attrs: (state, part) => {
        if (!state.handle) return { type: "button", tabindex: "-1", "aria-hidden": "true" };
        return {
          type: "button",
          "aria-label": `Reorder ${part.api.labelOf(part.key, state)}`,
          "aria-pressed": String(part.api.reorder.moving(state, part.key)),
          "aria-describedby": `${part.id}-instructions`,
          "aria-disabled": state.disabled || part.api.itemDisabled(part.key) ? "true" : undefined,
        };
      },
      on: {
        keydown: (event, { api, key, store }) => {
          if (store.get().handle) api.reorder.keydown(event, key);
        },
        pointerdown: (event, { api, key, store }) => {
          if (store.get().handle) api.reorder.pointerdown(event, key);
        },
      },
    }),
    "item-move": slot<{ id?: string; value: string; to: string }>({
      props: {
        id: "id",
        value: { kind: "string", from: "item", required: true },
        to: "string",
      },
      role: "button",
      focus: "native",
      press: ({ api, props }) => {
        api.move(props.value, props.to as SortableMoveTarget);
      },
      attrs: (state, part) => {
        const order = part.api.reorder.order(state);
        const index = order.indexOf(part.props.value);
        const stuck =
          state.disabled ||
          ((part.props.to === "first" || part.props.to === "previous") && index === 0) ||
          ((part.props.to === "last" || part.props.to === "next") && index === order.length - 1);
        return {
          type: "button",
          "aria-disabled": stuck ? "true" : undefined,
        };
      },
    }),
    instructions: slot({
      attrs: (_state, part) => ({ id: `${part.id}-instructions`, hidden: "" }),
    }),
  }),
  agent: { actions: ["move"] },
});

type SortableTreeOptions = {
  value?: TreeReorderRow[];
  defaultValue?: TreeReorderRow[];
  onValueChange?: (
    value: TreeReorderRow[],
    details: ChangeDetails<TreeReorderReason> & TreePlace & { key: string },
  ) => void;
  maxDepth?: number;
  indent?: number;
  preview?: boolean;
  animate?: boolean;
  getItemLabel?: (value: string) => string | undefined;
  getMessage?: (message: TreeReorderMessage) => string;
};

type SortableTreeState = {
  value: TreeReorderRow[];
  moving: TreeReorderDraft | null;
  focused: string | null;
  maxDepth: number | null;
  indent: number;
  animate: boolean;
};

const sortableTree = definePrimitive({
  name: "sortable-tree",
  options: {
    value: "value",
    defaultValue: "value",
    onValueChange: "callback",
    maxDepth: "number",
    indent: "number",
    preview: "boolean",
    animate: "boolean",
    getItemLabel: "callback",
    getMessage: "callback",
  },
  controlled: ["value"],
  state: (options: SortableTreeOptions): SortableTreeState => ({
    value: options.value ?? options.defaultValue ?? [],
    moving: null,
    focused: null,
    maxDepth: options.maxDepth ?? null,
    indent: options.indent ?? 24,
    animate: options.animate ?? true,
  }),
  sync: (options) => ({
    ...(options.value === undefined ? {} : { value: options.value }),
    maxDepth: options.maxDepth ?? null,
    indent: options.indent ?? 24,
    animate: options.animate ?? true,
  }),
  api: (context) => {
    const change = createChange(context);
    const store = context.store;
    const roving = createRovingFocus<SortableTreeState, SortableItemProps>(context, {
      slot: "item",
      key: "focused",
    });
    const tree = createTreeReorder<SortableTreeState>(context, {
      key: "value",
      draft: "moving",
      set: (value, details) => change("value", value, details),
      indent: () => store.get().indent,
      maxDepth: () => store.get().maxDepth ?? Number.POSITIVE_INFINITY,
      disabled: (key) => !!roving.items().find((item) => item.key === key)?.props.disabled,
      label: (key) => context.options().getItemLabel?.(key),
      message: (message) => context.options().getMessage?.(message) ?? treeReorderMessage(message),
      preview: context.options().preview ?? false,
      createAutoScroll: { edge: 48, speed: 14 },
    });
    return {
      tree,
      roving,
      move(key: string, before: string | null, depth: number) {
        return tree.move(key, before, depth);
      },
    };
  },
  slots: (slot) => ({
    root: slot({}),
    content: slot<{}, { rows: TreeReorderRow[] }>({
      role: "tree",
      keys: { none: "Each row handles its own keys." },
      state: (state, part) => ({ rows: part.api.tree.rows(state) }),
      attrs: (state) => ({
        "aria-roledescription": "sortable tree",
        "data-moving": state.moving ? "" : undefined,
      }),
    }),
    item: slot<SortableItemProps, { depth: number; grabbed: boolean; dragging: boolean }>({
      props: { value: "string", disabled: "boolean" },
      role: "treeitem",
      focus: "roving",
      press: { none: "Space and Enter pick the row up from keydown." },
      state: (state, part) => ({
        depth: part.api.tree.rows(state).find((row) => row.key === part.key)?.depth ?? 0,
        grabbed: part.api.tree.moving(state, part.key),
        dragging: part.api.tree.dragging(state, part.key),
      }),
      attrs: (state, part) => {
        const rows = part.api.tree.rows(state);
        const index = rows.findIndex((row) => row.key === part.key);
        const depth = rows[index]?.depth ?? 0;
        const grabbed = part.api.tree.moving(state, part.key);
        const dragging = part.api.tree.dragging(state, part.key);
        return {
          tabindex: part.api.roving.tabIndex(state, part),
          "aria-level": String(depth + 1),
          "aria-selected": String(grabbed),
          "aria-roledescription": "sortable item",
          "aria-describedby": `${part.id}-instructions`,
          "aria-disabled": part.props.disabled ? "true" : undefined,
          "data-depth": String(depth),
          "data-grabbed": grabbed ? "" : undefined,
          "data-placeholder": dragging ? "" : undefined,
          "data-disabled": part.props.disabled ? "" : undefined,
        };
      },
      on: {
        keydown: (event, { el, api, key }) => {
          if (event.target !== el) return;
          if (!api.tree.keydown(event, key)) api.roving.keydown(event, el!);
        },
        pointerdown: (event, { api, key }) => api.tree.pointerdown(event, key),
      },
      bind: (el, part) => {
        const writeDepth = () => {
          const state = part.store.get();
          const depth = part.api.tree.rows(state).find((row) => row.key === part.key)?.depth ?? 0;
          el.style.setProperty("--sortable-indent", `${depth * state.indent}px`);
        };
        writeDepth();
        const cleanups = [
          part.api.roving.bind(el, part),
          part.api.tree.bind(el, part.key),
          part.store.subscribe(writeDepth),
          bindLayoutAnimation(el, part.store.subscribe, () => {
            const state = part.store.get();
            return {
              order: part.api.tree.rows(state),
              skip: !state.animate || part.api.tree.dragging(state, part.key),
            };
          }),
        ];
        return () => cleanups.forEach((cleanup) => cleanup());
      },
    }),
    instructions: slot({
      attrs: (_state, part) => ({ id: `${part.id}-instructions`, hidden: "" }),
    }),
  }),
  agent: { actions: ["move"] },
});

const Parts = createParts(sortable, {
  root: "div",
  content: "div",
  item: "div",
  "item-handle": "button",
  "item-move": "button",
  instructions: "span",
});

const TreeParts = createParts(sortableTree, {
  root: "div",
  content: "div",
  item: "div",
  instructions: "span",
});

type PartClassName<T> = Omit<React.ComponentProps<T extends React.ElementType ? T : never>, "className"> & {
  className?: string;
};

type ItemPartProps<T> = Omit<PartClassName<T>, "value"> & { value?: string };

type ButtonStyleProps = Pick<React.ComponentProps<typeof Button>, "variant" | "size">;

function Sortable({ className, children, ...props }: PartClassName<typeof Parts.Root>) {
  return (
    <Parts.Root className={cn("group/sortable w-full data-disabled:opacity-60", className)} {...props}>
      {children as React.ReactNode}
      <Parts.Instructions>{instructions}</Parts.Instructions>
    </Parts.Root>
  );
}

function SortableContent({ className, ...props }: PartClassName<typeof Parts.Content>) {
  return (
    <Parts.Content
      className={cn(
        "flex flex-col gap-2 outline-none",
        "data-[orientation=horizontal]:flex-row",
        "data-[orientation=grid]:grid data-[orientation=grid]:grid-cols-[repeat(auto-fill,minmax(8rem,1fr))]",
        className,
      )}
      {...props}
    />
  );
}

function SortableItem({ className, ...props }: PartClassName<typeof Parts.Item>) {
  return (
    <Parts.Item
      className={cn(
        "group/sortable-item relative rounded-lg outline-none select-none transition-[box-shadow,background-color,opacity]",
        "not-data-handle:cursor-grab not-data-handle:touch-none not-data-handle:active:cursor-grabbing",
        "focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        "data-grabbed:ring-ring/50 data-grabbed:bg-background data-grabbed:z-10 data-grabbed:shadow-lg data-grabbed:ring-2",
        "data-dragging:transform-[translate(var(--drag-x,0),var(--drag-y,0))] data-dragging:transition-none",
        "data-placeholder:opacity-40 data-placeholder:shadow-none data-placeholder:ring-0",
        "data-disabled:cursor-default",
        "[&[data-drag-preview]]:shadow-xl [&[data-drag-preview]]:ring-ring/50 [&[data-drag-preview]]:ring-2 [&[data-drag-preview]]:opacity-100",
        className,
      )}
      {...props}
    />
  );
}

function SortableItemHandle({
  className,
  children,
  variant = "ghost",
  size = "icon-sm",
  ...props
}: ItemPartProps<typeof Parts.ItemHandle> & ButtonStyleProps) {
  return (
    <Parts.ItemHandle
      render={<Button variant={variant} size={size} />}
      className={cn(
        "text-muted-foreground shrink-0 cursor-grab touch-none active:cursor-grabbing",
        "aria-disabled:cursor-not-allowed aria-pressed:bg-accent aria-pressed:text-foreground",
        "group-data-disabled/sortable-item:cursor-not-allowed group-data-disabled/sortable-item:opacity-40",
        className,
      )}
      {...(props as PartClassName<typeof Parts.ItemHandle>)}
    >
      {children ?? <GripVerticalIcon aria-hidden="true" />}
    </Parts.ItemHandle>
  );
}

function SortableItemMove({
  className,
  variant = "ghost",
  size = "icon-sm",
  ...props
}: ItemPartProps<typeof Parts.ItemMove> & ButtonStyleProps) {
  return (
    <Parts.ItemMove
      render={<Button variant={variant} size={size} />}
      className={cn("text-muted-foreground aria-disabled:pointer-events-none aria-disabled:opacity-40", className)}
      {...(props as PartClassName<typeof Parts.ItemMove>)}
    />
  );
}

function SortableTree({ className, children, ...props }: PartClassName<typeof TreeParts.Root>) {
  return (
    <TreeParts.Root className={cn("group/sortable w-full", className)} {...props}>
      {children as React.ReactNode}
      <TreeParts.Instructions>{treeInstructions}</TreeParts.Instructions>
    </TreeParts.Root>
  );
}

function SortableTreeContent({ className, ...props }: PartClassName<typeof TreeParts.Content>) {
  return <TreeParts.Content className={cn("flex flex-col gap-1 outline-none", className)} {...props} />;
}

function SortableTreeItem({ className, ...props }: PartClassName<typeof TreeParts.Item>) {
  return (
    <TreeParts.Item
      className={cn(
        "group/sortable-item relative ms-(--sortable-indent,0px) cursor-grab touch-none rounded-md outline-none select-none active:cursor-grabbing",
        "transition-[margin,box-shadow,background-color,opacity]",
        "focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        "data-grabbed:ring-ring/50 data-grabbed:bg-background data-grabbed:z-10 data-grabbed:ring-2",
        "data-placeholder:opacity-40 data-placeholder:ring-0",
        "data-disabled:cursor-default",
        "[&[data-drag-preview]]:shadow-xl [&[data-drag-preview]]:ring-ring/50 [&[data-drag-preview]]:ring-2 [&[data-drag-preview]]:opacity-100",
        className,
      )}
      {...props}
    />
  );
}

export {
  Sortable,
  SortableContent,
  SortableItem,
  SortableItemHandle,
  SortableItemMove,
  SortableTree,
  SortableTreeContent,
  SortableTreeItem,
  sortable,
  sortableTree,
};
export type {
  ReorderMessage as SortableMessage,
  SortableMoveTarget,
  SortableOptions,
  SortableOrientation,
  SortableTreeOptions,
  TreeReorderMessage as SortableTreeMessage,
  TreeReorderRow as SortableTreeRow,
};
