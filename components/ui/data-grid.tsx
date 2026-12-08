"use client";

import * as React from "react";
import {
  announce,
  bindDrag,
  createCellRange,
  createChange,
  createGridFocus,
  createInlineEdit,
  createSelection,
  createVirtualizer,
  definePrimitive,
  isRTL,
  textToCells,
  type CellRange,
  type ChangeDetails,
  type GridCell,
  type InlineEditReason,
} from "@ui-sdk/core";
import { createParts, usePart, usePrimitive } from "@ui-sdk/react/primitive";
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  DownloadIcon,
  EllipsisVerticalIcon,
  EyeOffIcon,
  LayersIcon,
  MoveHorizontalIcon,
  PinIcon,
  PinOffIcon,
  PlusCircleIcon,
  SearchIcon,
  Settings2Icon,
  XIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const SELECT_COLUMN = "__select";
const HEADER_ROW = "__header";
const SEPARATOR = "\u001f";

type DataGridSort = { id: string; desc: boolean };
type DataGridFilterState = Record<string, string[]>;
type DataGridDensity = "compact" | "default" | "comfortable";
type DataGridEditor = "text" | "select" | "toggle";
type DataGridColumnState = {
  order: string[];
  hidden: string[];
  pinned: string[];
  widths: Record<string, number>;
};
type DataGridColumnInfo = {
  label: string;
  sortable: boolean;
  hideable: boolean;
  resizable: boolean;
  pinnable: boolean;
  minWidth: number;
  maxWidth: number;
  defaultWidth: number;
};

// "select-all" and "column-menu" aren't in the shared vocabulary.
type DataGridChangeReason =
  | "item-press"
  | "list-navigation"
  | "imperative"
  | "input-change"
  | "clear-press"
  | "drag"
  | "move-key"
  | "collapse"
  | "select-all"
  | "column-menu";

type Details = ChangeDetails<DataGridChangeReason>;

type DataGridPrimitiveOptions = {
  rows?: string[];
  groups?: string[];
  columns?: string[];
  density?: string;
  selectable?: boolean;
  multiSort?: boolean;
  pageSize?: number;
  sort?: DataGridSort[];
  defaultSort?: DataGridSort[];
  onSortChange?: (value: DataGridSort[], details: Details) => void;
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (value: string[], details: Details) => void;
  columnState?: DataGridColumnState;
  defaultColumnState?: DataGridColumnState;
  onColumnStateChange?: (value: DataGridColumnState, details: Details) => void;
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (value: string, details: Details) => void;
  filters?: DataGridFilterState;
  defaultFilters?: DataGridFilterState;
  onFiltersChange?: (value: DataGridFilterState, details: Details) => void;
  groupBy?: string | null;
  defaultGroupBy?: string | null;
  onGroupByChange?: (value: string | null, details: Details) => void;
  collapsed?: string[];
  defaultCollapsed?: string[];
  onCollapsedChange?: (value: string[], details: Details) => void;
  menu?: string | null;
  defaultMenu?: string | null;
  onMenuChange?: (value: string | null, details: Details) => void;
  getColumnInfo?: (id: string) => DataGridColumnInfo | undefined;
  getRowLabel?: (id: string) => string;
  getCellText?: (rowId: string, columnId: string, purpose: "copy" | "edit") => string;
  getEditor?: (rowId: string, columnId: string) => DataGridEditor | null;
  onCellEdit?: (
    rowId: string,
    columnId: string,
    text: string,
    details: { reason: InlineEditReason | "paste" | "agent"; event?: Event },
  ) => boolean | string;
  onCellToggle?: (rowId: string, columnId: string) => void;
  reveal?: (row: number) => void;
};

type DataGridState = {
  rows: string[];
  groups: string[];
  columns: string[];
  density: string;
  selectable: boolean;
  sort: DataGridSort[];
  selected: string[];
  columnState: DataGridColumnState;
  query: string;
  filters: DataGridFilterState;
  groupBy: string | null;
  collapsed: string[];
  menu: string | null;
  active: GridCell | null;
  range: CellRange | null;
  editing: string | null;
  editError: string | null;
};

type DataGridCellProps = {
  value: string;
  row: number;
  col: number;
  rowId: string;
  colId: string;
};

const emptyColumnState: DataGridColumnState = { order: [], hidden: [], pinned: [], widths: {} };

const instructions =
  "Arrow keys move between cells. Enter sorts a column or edits a cell, Escape cancels. Shift with arrows selects cells. On a column header, Shift+F10 opens the column menu, Alt with Left or Right resizes the column, and adding Shift moves it.";

const cellKey = (rowId: string, colId: string) => `${rowId}${SEPARATOR}${colId}`;
const splitKey = (key: string) => {
  const at = key.lastIndexOf(SEPARATOR);
  return { rowId: key.slice(0, at), colId: key.slice(at + 1) };
};

function isInside(el: HTMLElement | undefined, target: EventTarget | null) {
  return !!el && target instanceof Node && el.contains(target);
}

function interactiveTarget(el: HTMLElement | undefined, target: EventTarget | null) {
  if (!el || !(target instanceof Element) || target === el) return null;
  const found = target.closest("button, a[href], input, textarea, [role='checkbox'], [data-grid-interactive]");
  return found && el.contains(found) && found !== el ? (found as HTMLElement) : null;
}

const dataGridPrimitive = definePrimitive({
  name: "data-grid",
  options: {
    rows: "list",
    groups: "list",
    columns: "list",
    density: "string",
    selectable: "boolean",
    multiSort: "boolean",
    pageSize: "number",
    sort: "list",
    defaultSort: "list",
    onSortChange: "callback",
    selected: "list",
    defaultSelected: "list",
    onSelectedChange: "callback",
    columnState: "value",
    defaultColumnState: "value",
    onColumnStateChange: "callback",
    query: "string",
    defaultQuery: "string",
    onQueryChange: "callback",
    filters: "value",
    defaultFilters: "value",
    onFiltersChange: "callback",
    groupBy: "value",
    defaultGroupBy: "value",
    onGroupByChange: "callback",
    collapsed: "list",
    defaultCollapsed: "list",
    onCollapsedChange: "callback",
    menu: "value",
    defaultMenu: "value",
    onMenuChange: "callback",
    getColumnInfo: "callback",
    getRowLabel: "callback",
    getCellText: "callback",
    getEditor: "callback",
    onCellEdit: "action",
    onCellToggle: "callback",
    reveal: "callback",
  },
  controlled: ["sort", "selected", "columnState", "query", "filters", "groupBy", "collapsed", "menu"],
  state: (options: DataGridPrimitiveOptions): DataGridState => ({
    rows: options.rows ?? [],
    groups: options.groups ?? [],
    columns: options.columns ?? [],
    density: options.density ?? "default",
    selectable: options.selectable ?? false,
    sort: options.sort ?? options.defaultSort ?? [],
    selected: options.selected ?? options.defaultSelected ?? [],
    columnState: options.columnState ?? options.defaultColumnState ?? emptyColumnState,
    query: options.query ?? options.defaultQuery ?? "",
    filters: options.filters ?? options.defaultFilters ?? {},
    groupBy: options.groupBy ?? options.defaultGroupBy ?? null,
    collapsed: options.collapsed ?? options.defaultCollapsed ?? [],
    menu: options.menu ?? options.defaultMenu ?? null,
    active: null,
    range: null,
    editing: null,
    editError: null,
  }),
  sync: (options) => ({
    rows: options.rows ?? [],
    groups: options.groups ?? [],
    columns: options.columns ?? [],
    density: options.density ?? "default",
    selectable: options.selectable ?? false,
    ...(options.sort === undefined ? {} : { sort: options.sort }),
    ...(options.selected === undefined ? {} : { selected: options.selected }),
    ...(options.columnState === undefined ? {} : { columnState: options.columnState }),
    ...(options.query === undefined ? {} : { query: options.query }),
    ...(options.filters === undefined ? {} : { filters: options.filters }),
    ...(options.groupBy === undefined ? {} : { groupBy: options.groupBy }),
    ...(options.collapsed === undefined ? {} : { collapsed: options.collapsed }),
    ...(options.menu === undefined ? {} : { menu: options.menu }),
  }),
  api: (context) => {
    const change = createChange(context);
    const store = context.store;
    const options = () => context.options();
    const gridRows = () => store.get().rows.length + 1;
    const gridCols = () => store.get().columns.length;

    let groupSource: string[] | null = null;
    let groupSet = new Set<string>();
    const isGroup = (rowId: string) => {
      const { groups } = store.get();
      if (groups !== groupSource) {
        groupSource = groups;
        groupSet = new Set(groups);
      }
      return groupSet.has(rowId);
    };
    const rowIdAt = (row: number) => (row <= 0 ? HEADER_ROW : store.get().rows[row - 1]);
    const dataRows = () => store.get().rows.filter((id) => !isGroup(id));
    const info = (id: string) => options().getColumnInfo?.(id);
    const label = (id: string) => info(id)?.label ?? id;
    const rowLabel = (id: string) => options().getRowLabel?.(id) ?? id;
    const editorOf = (rowId: string, colId: string) =>
      colId === SELECT_COLUMN || isGroup(rowId) ? null : (options().getEditor?.(rowId, colId) ?? null);
    const reveal = (cell: GridCell) => options().reveal?.(cell.row);

    const grid = createGridFocus(context, {
      key: "active",
      rows: gridRows,
      cols: gridCols,
      pageSize: () => options().pageSize ?? 10,
      disabled: (cell) => cell.col > 0 && isGroup(rowIdAt(cell.row)),
      reveal,
    });
    const range = createCellRange(context, { key: "range", grid, rows: gridRows, cols: gridCols, reveal });
    const selection = createSelection<DataGridPrimitiveOptions, DataGridState, "selected", DataGridChangeReason>(
      context,
      {
        key: "selected",
        set: (value, details) => change("selected", value, details),
        order: dataRows,
        multiple: () => true,
      },
    );

    const commit = (
      rowId: string,
      colId: string,
      text: string,
      details: { reason: InlineEditReason | "paste" | "agent"; event?: Event },
    ) => {
      const result = options().onCellEdit?.(rowId, colId, text, details) ?? false;
      if (result === true) {
        store.set({ editError: null });
        return true;
      }
      const message = typeof result === "string" ? result : `${label(colId)} could not be saved`;
      store.set({ editError: message });
      if (details.reason !== "paste") announce(message, { priority: "assertive" });
      return false;
    };

    const edit = createInlineEdit(context, {
      key: "editing",
      value: (id) => {
        const { rowId, colId } = splitKey(id);
        return options().getCellText?.(rowId, colId, "edit") ?? "";
      },
      commit: (id, text, details) => {
        const { rowId, colId } = splitKey(id);
        return commit(rowId, colId, text, details);
      },
      disabled: (id) => {
        const { rowId, colId } = splitKey(id);
        const editor = editorOf(rowId, colId);
        return editor === null || editor === "toggle";
      },
    });

    const focusCell = (cell: GridCell) => grid.focus(cell, { reason: "imperative" });
    const columnIndex = (colId: string) => store.get().columns.indexOf(colId);
    const focusHeader = (colId: string) => {
      const col = columnIndex(colId);
      if (col !== -1) focusCell({ row: 0, col });
    };

    const setColumnState = (next: Partial<DataGridColumnState>, details: Details) =>
      change("columnState", { ...store.get().columnState, ...next }, details);

    const sortBy = (colId: string, direction: "asc" | "desc" | "none", details: Details & { additive?: boolean }) => {
      if (!info(colId)?.sortable) throw new Error(`${label(colId)} can't be sorted`);
      const current = store.get().sort;
      const rest = details.additive ? current.filter((s) => s.id !== colId) : [];
      const next = direction === "none" ? rest : [...rest, { id: colId, desc: direction === "desc" }];
      const done = change("sort", next, { reason: details.reason, event: details.event });
      if (done)
        announce(direction === "none" ? `Sort by ${label(colId)} removed` : `Sorted by ${label(colId)}, ${direction === "asc" ? "ascending" : "descending"}`);
      return done;
    };

    const cycleSort = (colId: string, additive: boolean, event?: Event) => {
      const current = store.get().sort.find((s) => s.id === colId);
      const direction = !current ? "asc" : current.desc ? "none" : "desc";
      return sortBy(colId, direction, {
        reason: event instanceof KeyboardEvent ? "list-navigation" : "item-press",
        event,
        additive: additive && !!options().multiSort,
      } as Details & { additive: boolean });
    };

    const toggleRow = (rowId: string, event?: Event) => {
      const mouse = event as MouseEvent | KeyboardEvent | undefined;
      const reason = event instanceof KeyboardEvent ? "list-navigation" : "item-press";
      if (mouse?.shiftKey && selection.anchor()) selection.extend(rowId, { from: selection.anchor(), additive: true, reason, event });
      else selection.toggle(rowId, { reason, event });
      selection.setAnchor(rowId);
    };

    const toggleAll = (event?: Event) => {
      const rows = dataRows();
      const { selected } = store.get();
      const all = rows.length > 0 && rows.every((id) => selected.includes(id));
      const next = all ? selected.filter((id) => !rows.includes(id)) : Array.from(new Set([...selected, ...rows]));
      change("selected", next, { reason: "select-all", event });
    };

    const resizeColumn = (colId: string, width: number, details: Details) => {
      const column = info(colId);
      if (!column?.resizable) return false;
      const clamped = Math.round(Math.min(column.maxWidth, Math.max(column.minWidth, width)));
      const { widths } = store.get().columnState;
      if (widths[colId] === clamped) return false;
      return setColumnState({ widths: { ...widths, [colId]: clamped } }, details);
    };

    const widthOf = (colId: string) => store.get().columnState.widths[colId] ?? info(colId)?.defaultWidth ?? 160;

    const moveColumn = (colId: string, by: -1 | 1, details: Details) => {
      const visible = store.get().columns.filter((id) => id !== SELECT_COLUMN);
      const at = visible.indexOf(colId);
      const neighbor = visible[at + by];
      if (at === -1 || !neighbor) return false;
      const { order, pinned } = store.get().columnState;
      if (pinned.includes(colId) !== pinned.includes(neighbor)) return false;
      const nextOrder = order.filter((id) => id !== colId);
      const target = nextOrder.indexOf(neighbor);
      nextOrder.splice(by === 1 ? target + 1 : target, 0, colId);
      const done = setColumnState({ order: nextOrder }, details);
      if (done) {
        announce(`${label(colId)} moved ${by === 1 ? "right" : "left"}`);
        requestAnimationFrame(() => focusHeader(colId));
      }
      return done;
    };

    const pinColumn = (colId: string, pin: boolean, details: Details) => {
      const { pinned } = store.get().columnState;
      if (pinned.includes(colId) === pin) return false;
      return setColumnState({ pinned: pin ? [...pinned, colId] : pinned.filter((id) => id !== colId) }, details);
    };

    const setColumnVisible = (colId: string, visible: boolean, details: Details) => {
      if (!visible && !info(colId)?.hideable) throw new Error(`${label(colId)} can't be hidden`);
      const { hidden } = store.get().columnState;
      if (hidden.includes(colId) === !visible) return false;
      return setColumnState({ hidden: visible ? hidden.filter((id) => id !== colId) : [...hidden, colId] }, details);
    };

    const findColumn = (name: string) => {
      const order = store.get().columnState.order;
      const match = order.find((id) => id === name || label(id).toLowerCase() === name.toLowerCase());
      if (!match) throw new Error(`No column "${name}". Its columns: ${order.map(label).join(", ")}.`);
      return match;
    };
    const findRow = (name: string) => {
      const match = dataRows().find((id) => id === name || rowLabel(id).toLowerCase() === name.toLowerCase());
      if (!match) throw new Error(`No row "${name}" is shown`);
      return match;
    };

    const textAt = ({ row, col }: GridCell, purpose: "copy" | "edit") => {
      const colId = store.get().columns[col];
      if (!colId || colId === SELECT_COLUMN) return "";
      if (row === 0) return label(colId);
      const rowId = rowIdAt(row);
      if (isGroup(rowId)) return col === 0 ? rowLabel(rowId) : "";
      return options().getCellText?.(rowId, colId, purpose) ?? "";
    };

    let columnBeforeGroup = 0;
    const navigate = (event: KeyboardEvent, cell: GridCell) => {
      const vertical =
        (event.key === "ArrowUp" || event.key === "ArrowDown") &&
        !event.shiftKey &&
        !event.altKey &&
        !event.ctrlKey &&
        !event.metaKey;
      const row = cell.row + (event.key === "ArrowDown" ? 1 : -1);
      if (vertical && row >= 0 && row < gridRows()) {
        const fromGroup = cell.row > 0 && isGroup(rowIdAt(cell.row));
        const toGroup = row > 0 && isGroup(rowIdAt(row));
        if (fromGroup || toGroup) {
          event.preventDefault();
          if (!fromGroup) columnBeforeGroup = cell.col;
          grid.focus({ row, col: toGroup ? 0 : columnBeforeGroup }, { reason: "list-navigation", event });
          return;
        }
      }
      range.keydown(event);
    };

    const cellKeydown = (event: KeyboardEvent, el: HTMLElement | undefined, cell: DataGridCellProps) => {
      if (!isInside(el, event.target)) return;
      const inner = interactiveTarget(el, event.target);
      if (inner) {
        if (event.key === "Escape" && !event.defaultPrevented) {
          event.preventDefault();
          focusCell(cell);
        } else if (inner.tagName !== "INPUT" && inner.tagName !== "TEXTAREA" && event.key.startsWith("Arrow")) {
          navigate(event, cell);
        }
        return;
      }
      const command = event.ctrlKey || event.metaKey || event.altKey;
      const plain = !command && !event.shiftKey;
      if (isGroup(cell.rowId)) {
        if (plain && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          toggleGroup(cell.rowId, event);
          return;
        }
        navigate(event, cell);
        return;
      }
      if (cell.colId === SELECT_COLUMN && !command && event.key === " " && !event.shiftKey) {
        event.preventDefault();
        toggleRow(cell.rowId, event);
        return;
      }
      const editor = editorOf(cell.rowId, cell.colId);
      if (editor === "toggle" && plain && (event.key === " " || event.key === "Enter")) {
        event.preventDefault();
        options().onCellToggle?.(cell.rowId, cell.colId);
        return;
      }
      if ((editor === "text" || editor === "select") && edit.keydown(event, cell.value)) return;
      if (!editor && plain && event.key === "Enter" && el) {
        const action = el.querySelector<HTMLElement>("button, a[href], [data-grid-interactive]");
        if (action) {
          event.preventDefault();
          action.focus();
          return;
        }
      }
      navigate(event, cell);
    };

    const headerKeydown = (event: KeyboardEvent, el: HTMLElement | undefined, cell: DataGridCellProps) => {
      if (!isInside(el, event.target)) return;
      if (event.target !== el) {
        if (event.key === "Escape") focusCell(cell);
        return;
      }
      const command = event.ctrlKey || event.metaKey;
      if ((event.key === "Enter" || event.key === " ") && !command && !event.altKey) {
        event.preventDefault();
        if (cell.colId === SELECT_COLUMN) toggleAll(event);
        else if (info(cell.colId)?.sortable) cycleSort(cell.colId, event.shiftKey, event);
        return;
      }
      if (cell.colId !== SELECT_COLUMN && ((event.key === "F10" && event.shiftKey) || event.key === "ContextMenu")) {
        event.preventDefault();
        change("menu", cell.colId, { reason: "column-menu", event });
        return;
      }
      if (cell.colId !== SELECT_COLUMN && event.altKey && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
        event.preventDefault();
        const forward = (event.key === "ArrowRight") !== (el ? isRTL(el) : false);
        if (event.shiftKey) moveColumn(cell.colId, forward ? 1 : -1, { reason: "move-key", event } as Details);
        else {
          const width = widthOf(cell.colId) + (forward ? 16 : -16);
          if (resizeColumn(cell.colId, width, { reason: "move-key", event } as Details))
            announce(`${label(cell.colId)} is ${Math.round(widthOf(cell.colId))} pixels wide`);
        }
        return;
      }
      navigate(event, cell);
    };

    const toggleGroup = (groupId: string, event?: Event) => {
      const { collapsed } = store.get();
      const open = collapsed.includes(groupId);
      return change("collapsed", open ? collapsed.filter((id) => id !== groupId) : [...collapsed, groupId], {
        reason: "collapse",
        event,
      });
    };

    const copy = (event: ClipboardEvent) => {
      const state = store.get();
      if (!state.active || state.editing) return;
      const text = range.text(state, (cell) => textAt(cell, "copy"));
      event.preventDefault();
      event.clipboardData?.setData("text/plain", text);
      const bounds = range.bounds(state);
      const count = bounds ? (bounds.bottom - bounds.top + 1) * (bounds.right - bounds.left + 1) : 1;
      announce(`Copied ${count} ${count === 1 ? "cell" : "cells"}`);
    };

    const paste = (event: ClipboardEvent) => {
      const state = store.get();
      if (!state.active || state.editing) return;
      const cells = textToCells(event.clipboardData?.getData("text/plain") ?? "");
      const bounds = range.bounds(state);
      if (!bounds || cells.length === 0) return;
      event.preventDefault();
      let written = 0;
      let refused = 0;
      const top = Math.max(1, bounds.top);
      cells.forEach((values, r) => {
        values.forEach((text, c) => {
          const row = top + r;
          const colId = state.columns[bounds.left + c];
          const rowId = state.rows[row - 1];
          if (!colId || !rowId) return;
          const editor = editorOf(rowId, colId);
          if (!editor) return;
          if (commit(rowId, colId, text, { reason: "paste", event })) written++;
          else refused++;
        });
      });
      store.set({ editError: null });
      announce(
        `Pasted ${written} ${written === 1 ? "cell" : "cells"}${refused ? `, ${refused} refused` : ""}`,
        refused ? { priority: "assertive" } : undefined,
      );
    };

    return {
      grid,
      range,
      selection,
      edit,
      editorOf,
      isGroup,
      cellKeydown,
      headerKeydown,
      copy,
      paste,
      toggleRow,
      toggleAll,
      toggleGroup,
      cycleSort,
      focusCell,
      focusHeader,
      widthOf,
      cellPointerdown(event: PointerEvent, el: HTMLElement | undefined, cell: DataGridCellProps) {
        if (!isInside(el, event.target)) return;
        if (interactiveTarget(el, event.target)) {
          grid.focus(cell, { reason: "item-press", event });
          return;
        }
        if (store.get().editing === cell.value) return;
        range.pointerdown(event, cell);
      },
      cellDblclick(event: MouseEvent, el: HTMLElement | undefined, cell: DataGridCellProps) {
        if (!isInside(el, event.target) || interactiveTarget(el, event.target)) return;
        const editor = editorOf(cell.rowId, cell.colId);
        if (editor === "text" || editor === "select") edit.dblclick(event, cell.value);
      },
      headerPress(event: Event | undefined, el: HTMLElement | undefined, cell: DataGridCellProps) {
        if (event && (!isInside(el, event.target) || interactiveTarget(el, event.target))) return;
        if ((event?.target as Element | null)?.closest?.("[data-slot='data-grid-column-resizer']")) return;
        if (cell.colId === SELECT_COLUMN) toggleAll(event);
        else if (info(cell.colId)?.sortable) cycleSort(cell.colId, !!(event as MouseEvent | undefined)?.shiftKey, event);
      },
      inputKeydown(event: KeyboardEvent, rowId: string, colId: string) {
        if (event.key !== "Tab") {
          edit.inputKeydown(event);
          return;
        }
        if (!edit.inputKeydown(event)) return;
        event.preventDefault();
        const row = store.get().rows.indexOf(rowId) + 1;
        const col = columnIndex(colId) + (event.shiftKey ? -1 : 1);
        if (col >= 0 && col < gridCols()) focusCell({ row, col });
        else focusCell({ row, col: columnIndex(colId) });
      },
      choose(rowId: string, colId: string, value: string) {
        const done = commit(rowId, colId, value, { reason: "enter-key" });
        if (done) {
          edit.cancel();
          const row = store.get().rows.indexOf(rowId) + 1;
          requestAnimationFrame(() => focusCell({ row, col: columnIndex(colId) }));
        }
        return done;
      },
      cancelEdit(rowId: string, colId: string) {
        if (store.get().editing !== cellKey(rowId, colId)) return;
        edit.cancel();
        store.set({ editError: null });
        const row = store.get().rows.indexOf(rowId) + 1;
        requestAnimationFrame(() => focusCell({ row, col: columnIndex(colId) }));
      },
      resizeColumn,
      resize(colId: string, by: number, details: Details = { reason: "imperative" } as Details) {
        return resizeColumn(colId, widthOf(colId) + by, details);
      },
      resetWidth(colId: string) {
        const width = info(colId)?.defaultWidth;
        return width === undefined ? false : resizeColumn(colId, width, { reason: "imperative" } as Details);
      },
      startResize(event: PointerEvent, colId: string, el: HTMLElement | undefined) {
        if (!el || event.button !== 0) return;
        event.preventDefault();
        event.stopPropagation();
        const startX = event.clientX;
        const startWidth = widthOf(colId);
        const direction = isRTL(el) ? -1 : 1;
        el.setAttribute("data-resizing", "");
        bindDrag(el, event, {
          threshold: 0,
          onMove: (sample) =>
            resizeColumn(colId, startWidth + (sample.x - startX) * direction, {
              reason: "drag",
              event: sample.event,
            } as Details),
          onEnd: () => {
            el.removeAttribute("data-resizing");
            announce(`${label(colId)} is ${Math.round(widthOf(colId))} pixels wide`);
          },
        });
      },
      moveColumn,
      pinColumn,
      setColumnVisible,
      openMenu(colId: string | null, event?: Event) {
        return change("menu", colId, { reason: "column-menu", event });
      },
      sortBy(column: string, direction: "asc" | "desc" | "none" = "asc") {
        return sortBy(findColumn(column), direction, { reason: "imperative" } as Details);
      },
      clearSort() {
        return change("sort", [], { reason: "clear-press" });
      },
      search(text: string, event?: Event) {
        return change("query", text, { reason: event ? "input-change" : "imperative", event });
      },
      filter(text: string) {
        return change("query", text, { reason: "imperative" });
      },
      filterColumn(column: string, values: string[], event?: Event) {
        const id = findColumn(column);
        const next = { ...store.get().filters };
        if (values.length) next[id] = values;
        else delete next[id];
        return change("filters", next, { reason: event ? "item-press" : "imperative", event });
      },
      clearFilters(event?: Event) {
        change("query", "", { reason: "clear-press", event });
        return change("filters", {}, { reason: "clear-press", event });
      },
      groupBy(column: string | null, event?: Event) {
        const id = column ? findColumn(column) : null;
        store.set({ active: null, range: null });
        return change("groupBy", id, { reason: event ? "item-press" : "imperative", event });
      },
      selectRows(rows: string[]) {
        const ids = rows.map(findRow);
        return change("selected", Array.from(new Set([...store.get().selected, ...ids])), { reason: "imperative" });
      },
      clearSelection(event?: Event) {
        return change("selected", [], { reason: event ? "clear-press" : "imperative", event });
      },
      editCell(row: string, column: string, value: string) {
        const rowId = findRow(row);
        const colId = findColumn(column);
        const editor = editorOf(rowId, colId);
        if (!editor) throw new Error(`${label(colId)} can't be edited`);
        if (commit(rowId, colId, value, { reason: "agent" })) {
          store.set({ editError: null });
          return true;
        }
        const message = store.get().editError ?? `${label(colId)} could not be saved`;
        store.set({ editError: null });
        throw new Error(message);
      },
      showColumn(column: string) {
        return setColumnVisible(findColumn(column), true, { reason: "imperative" } as Details);
      },
      hideColumn(column: string) {
        return setColumnVisible(findColumn(column), false, { reason: "imperative" } as Details);
      },
    };
  },
  slots: (slot) => ({
    root: slot({
      role: "grid",
      keys: { none: "Each cell handles its own keys." },
      attrs: (state, part) => ({
        "aria-rowcount": String(state.rows.length + 1),
        "aria-colcount": String(state.columns.length),
        "aria-multiselectable": state.selectable ? "true" : undefined,
        "aria-describedby": `${part.id}-instructions`,
        "data-density": state.density,
        "data-editing": state.editing ? "" : undefined,
      }),
      bind: (el, part) => {
        const doc = el.ownerDocument;
        const within = () => el.contains(doc.activeElement) && doc.activeElement?.tagName !== "INPUT";
        const onCopy = (event: ClipboardEvent) => within() && part.api.copy(event);
        const onPaste = (event: ClipboardEvent) => within() && part.api.paste(event);
        doc.addEventListener("copy", onCopy);
        doc.addEventListener("paste", onPaste);
        return () => {
          doc.removeEventListener("copy", onCopy);
          doc.removeEventListener("paste", onPaste);
        };
      },
    }),
    row: slot<{ value: string; index: number }>({
      props: { value: "string", index: "number" },
      role: "row",
      attrs: (state, part) => {
        const selected = part.key !== HEADER_ROW && state.selected.includes(part.key);
        return {
          "aria-rowindex": String(part.props.index + 1),
          "aria-selected": state.selectable && part.key !== HEADER_ROW && !part.api.isGroup(part.key) ? String(selected) : undefined,
          "data-selected": selected ? "" : undefined,
          "data-group": part.api.isGroup(part.key) ? "" : undefined,
        };
      },
    }),
    "header-cell": slot<DataGridCellProps, { sorted: "asc" | "desc" | false; sortIndex: number; active: boolean }>({
      props: { value: "string", row: "number", col: "number", rowId: "string", colId: "string" },
      role: "columnheader",
      state: (state, part) => {
        const index = state.sort.findIndex((s) => s.id === part.props.colId);
        return {
          sorted: index === -1 ? false : state.sort[index].desc ? "desc" : "asc",
          sortIndex: index,
          active: part.api.grid.isActive(state, part.props),
        };
      },
      attrs: (state, part) => {
        const sort = state.sort.find((s) => s.id === part.props.colId);
        const primary = state.sort[0]?.id === part.props.colId;
        return {
          tabindex: part.api.grid.tabIndex(state, part.props),
          "aria-colindex": String(part.props.col + 1),
          "aria-sort": sort && primary ? (sort.desc ? "descending" : "ascending") : undefined,
          "data-sorted": sort ? (sort.desc ? "desc" : "asc") : undefined,
          "data-active": part.api.grid.isActive(state, part.props) ? "" : undefined,
          "data-column": part.props.colId,
        };
      },
      press: ({ el, api, props }, event) => api.headerPress(event, el, props),
      on: {
        keydown: (event, { el, api, props }) => api.headerKeydown(event, el, props),
        pointerdown: (event, { el, api, props }) => {
          if (!isInside(el, event.target)) return;
          if ((event.target as Element).closest?.("[data-slot='data-grid-column-resizer']")) return;
          api.grid.focus(props, { reason: "item-press", event });
        },
      },
      bind: (el, part) => part.api.range.bind(el, part.props),
    }),
    cell: slot<DataGridCellProps, { editing: boolean; error: string | null; active: boolean }>({
      props: { value: "string", row: "number", col: "number", rowId: "string", colId: "string" },
      role: "gridcell",
      focus: "roving",
      press: { none: "Pointer presses go through pointerdown; keys through keydown." },
      state: (state, part) => ({
        editing: state.editing === part.key,
        error: state.editing === part.key ? state.editError : null,
        active: part.api.grid.isActive(state, part.props),
      }),
      attrs: (state, part) => {
        const group = part.api.isGroup(part.props.rowId);
        const editor = part.api.editorOf(part.props.rowId, part.props.colId);
        return {
          tabindex: part.api.grid.tabIndex(state, part.props),
          ...(group ? {} : part.api.range.cellAttrs(state, part.props)),
          "aria-colindex": String(part.props.col + 1),
          "aria-readonly": !group && part.props.colId !== SELECT_COLUMN && !editor ? "true" : undefined,
          "aria-expanded": group ? String(!state.collapsed.includes(part.props.rowId)) : undefined,
          "data-active": part.api.grid.isActive(state, part.props) ? "" : undefined,
          "data-editing": state.editing === part.key ? "" : undefined,
          "data-editable": editor ? "" : undefined,
          "data-column": part.props.colId,
        };
      },
      on: {
        keydown: (event, { el, api, props }) => api.cellKeydown(event, el, props),
        pointerdown: (event, { el, api, props }) => api.cellPointerdown(event, el, props),
        dblclick: (event, { el, api, props }) => api.cellDblclick(event, el, props),
      },
      bind: (el, part) => part.api.range.bind(el, part.props),
    }),
    "cell-input": slot<{ rowId: string; colId: string }>({
      props: { rowId: "string", colId: "string" },
      attrs: (state) => ({
        "aria-invalid": state.editError ? "true" : undefined,
      }),
      on: {
        keydown: (event, { api, props }) => api.inputKeydown(event, props.rowId, props.colId),
        focusout: (event, { api }) => api.edit.end("focus-out", event),
      },
      bind: (el, { api }) => api.edit.bindInput(el as HTMLInputElement),
    }),
    "column-resizer": slot<{ value: string }>({
      props: { value: "string" },
      attrs: () => ({ "aria-hidden": "true" }),
      on: {
        pointerdown: (event, { el, api, key }) => api.startResize(event, key, el),
        dblclick: (event, { api, key }) => {
          event.stopPropagation();
          api.resetWidth(key);
        },
        click: (event) => event.stopPropagation(),
      },
    }),
    instructions: slot({
      attrs: (_state, part) => ({ id: `${part.id}-instructions`, hidden: "" }),
    }),
  }),
  agent: {
    actions: [
      "sortBy",
      "clearSort",
      "filter",
      "filterColumn",
      "clearFilters",
      "groupBy",
      "selectRows",
      "clearSelection",
      "editCell",
      "showColumn",
      "hideColumn",
    ],
  },
});

const Parts = createParts(dataGridPrimitive, {
  row: "tr",
  "header-cell": "th",
  cell: "td",
  "cell-input": "input",
  "column-resizer": "div",
  instructions: "span",
});

type DataGridHandle = ReturnType<typeof usePrimitive<typeof dataGridPrimitive>>;

type DataGridValue = string | number | boolean | Date | null | undefined;
type DataGridColumnType = "text" | "number" | "boolean" | "date";

type DataGridColumn<T> = {
  id: string;
  header: string;
  value: (row: T) => DataGridValue;
  text?: (row: T) => string;
  cell?: (row: T) => React.ReactNode;
  type?: DataGridColumnType;
  options?: readonly string[];
  editable?: boolean;
  sortable?: boolean;
  hideable?: boolean;
  resizable?: boolean;
  pinnable?: boolean;
  groupable?: boolean;
  filterable?: boolean;
  pinned?: boolean;
  hidden?: boolean;
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  align?: "start" | "center" | "end";
  className?: string;
  headerClassName?: string;
};

type DataGridCellEdit<T> = {
  row: T;
  rowId: string;
  column: DataGridColumn<T>;
  columnId: string;
  value: DataGridValue;
  text: string;
  reason: InlineEditReason | "paste" | "agent";
};

type DataGridItem<T> =
  | { kind: "row"; id: string; row: T }
  | { kind: "group"; id: string; value: string; count: number; column: DataGridColumn<T> };

function toDate(value: DataGridValue) {
  if (value instanceof Date) return value;
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) return new Date(`${value.slice(0, 10)}T00:00:00Z`);
  return null;
}

function formatValue<T>(column: DataGridColumn<T>, value: DataGridValue, locale: string) {
  if (value === null || value === undefined) return "";
  if (column.type === "number" && typeof value === "number") return new Intl.NumberFormat(locale).format(value);
  if (column.type === "date") {
    const date = toDate(value);
    return date
      ? new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(date)
      : String(value);
  }
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}

function cellText<T>(column: DataGridColumn<T>, row: T, locale: string) {
  return column.text ? column.text(row) : formatValue(column, column.value(row), locale);
}

function editText<T>(column: DataGridColumn<T>, row: T, locale: string) {
  const value = column.value(row);
  if (column.type === "number" && typeof value === "number") return String(value);
  if (column.type === "date") return toDate(value)?.toISOString().slice(0, 10) ?? "";
  if (value === null || value === undefined) return "";
  return column.options ? String(value) : cellText(column, row, locale);
}

function parseEdit<T>(column: DataGridColumn<T>, row: T, text: string): { value: DataGridValue } | { error: string } {
  const trimmed = text.trim();
  if (column.options) {
    const match = column.options.find((option) => option.toLowerCase() === trimmed.toLowerCase());
    return match ? { value: match } : { error: `${column.header} must be one of ${column.options.join(", ")}` };
  }
  if (column.type === "number") {
    const cleaned = trimmed.replace(/[\s,$€£%]/g, "");
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(cleaned)) return { error: `${column.header} needs a number` };
    return { value: Number(cleaned) };
  }
  if (column.type === "boolean") {
    const lower = trimmed.toLowerCase();
    if (["yes", "true", "1", "on"].includes(lower)) return { value: true };
    if (["no", "false", "0", "off"].includes(lower)) return { value: false };
    return { error: `${column.header} needs yes or no` };
  }
  if (column.type === "date") {
    let date: Date | null = null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) date = new Date(`${trimmed}T00:00:00Z`);
    else {
      const parsed = new Date(trimmed);
      if (!Number.isNaN(parsed.getTime())) {
        const year = /\d{4}/.test(trimmed) ? parsed.getFullYear() : new Date().getFullYear();
        date = new Date(Date.UTC(year, parsed.getMonth(), parsed.getDate()));
      }
    }
    if (!date || Number.isNaN(date.getTime())) return { error: `${column.header} needs a date, like 2026-11-20` };
    return { value: typeof column.value(row) === "string" ? date.toISOString().slice(0, 10) : date };
  }
  return { value: text };
}

function compareValues(a: DataGridValue, b: DataGridValue) {
  if (a === b) return 0;
  if (a === null || a === undefined || a === "") return 1;
  if (b === null || b === undefined || b === "") return -1;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "boolean" && typeof b === "boolean") return a === b ? 0 : a ? -1 : 1;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

function filterDataGridRows<T>(
  rows: readonly T[],
  columns: readonly DataGridColumn<T>[],
  query: string,
  filters: DataGridFilterState,
  locale = "en-US",
) {
  const needle = query.trim().toLowerCase();
  const active = Object.entries(filters).filter(([, values]) => values.length > 0);
  if (!needle && active.length === 0) return rows.slice();
  const byId = new Map(columns.map((column) => [column.id, column]));
  return rows.filter((row) => {
    for (const [id, values] of active) {
      const column = byId.get(id);
      if (column && !values.includes(String(column.value(row) ?? ""))) return false;
    }
    if (!needle) return true;
    return columns.some((column) => cellText(column, row, locale).toLowerCase().includes(needle));
  });
}

function sortDataGridRows<T>(rows: readonly T[], columns: readonly DataGridColumn<T>[], sort: readonly DataGridSort[]) {
  const byId = new Map(columns.map((column) => [column.id, column]));
  const keys = sort.map((s) => ({ column: byId.get(s.id), desc: s.desc })).filter((s) => s.column);
  if (keys.length === 0) return rows.slice();
  return rows
    .map((row, index) => ({ row, index }))
    .sort((a, b) => {
      for (const { column, desc } of keys) {
        const result = compareValues(column!.value(a.row), column!.value(b.row));
        if (result !== 0) {
          const missing = (v: DataGridValue) => v === null || v === undefined || v === "";
          if (missing(column!.value(a.row)) || missing(column!.value(b.row))) return result;
          return desc ? -result : result;
        }
      }
      return a.index - b.index;
    })
    .map((entry) => entry.row);
}

function dataGridToCSV<T>(rows: readonly T[], columns: readonly DataGridColumn<T>[], locale = "en-US") {
  const escape = (text: string) => (/[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text);
  const lines = [columns.map((column) => escape(column.header)).join(",")];
  for (const row of rows) lines.push(columns.map((column) => escape(cellText(column, row, locale))).join(","));
  return lines.join("\n");
}

function useControllable<V>(value: V | undefined, defaultValue: V, onChange?: (value: V) => void) {
  const [inner, setInner] = React.useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const set = React.useCallback(
    (next: V) => {
      if (!controlled) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [current, set] as const;
}

type DataGridContextValue<T = unknown> = {
  handle: DataGridHandle;
  label: string;
  locale: string;
  columns: DataGridColumn<T>[];
  columnById: Map<string, DataGridColumn<T>>;
  visibleColumns: DataGridColumn<T>[];
  pinnedCount: number;
  rows: readonly T[];
  filteredRows: T[];
  items: DataGridItem<T>[];
  pageItems: DataGridItem<T>[];
  getRowId: (row: T) => string;
  rowById: Map<string, T>;
  selectable: boolean;
  editable: boolean;
  loading: boolean;
  virtualize: boolean;
  height?: number | string;
  emptyState?: React.ReactNode;
  sort: DataGridSort[];
  query: string;
  filters: DataGridFilterState;
  groupBy: string | null;
  collapsed: string[];
  selected: string[];
  columnState: DataGridColumnState;
  menu: string | null;
  density: DataGridDensity;
  setDensity: (density: DataGridDensity) => void;
  page: number;
  setPage: (page: number) => void;
  pageSize: number | null;
  setPageSize: (size: number) => void;
  pageCount: number;
  getEditor: (rowId: string, columnId: string) => DataGridEditor | null;
  rowClassName?: (row: T) => string | undefined;
};

const DataGridContext = React.createContext<DataGridContextValue | null>(null);

function useDataGrid<T = unknown>() {
  const context = React.useContext(DataGridContext);
  if (!context) throw new Error("useDataGrid must be used inside <DataGrid>");
  return context as unknown as DataGridContextValue<T>;
}

type DataGridProps<T> = {
  label: string;
  rows: readonly T[];
  columns: DataGridColumn<T>[];
  getRowId: (row: T) => string;
  getRowLabel?: (row: T) => string;
  selectable?: boolean;
  multiSort?: boolean;
  locale?: string;
  loading?: boolean;
  emptyState?: React.ReactNode;
  virtualize?: boolean;
  height?: number | string;
  pageSize?: number;
  defaultPage?: number;
  onCellEdit?: (edit: DataGridCellEdit<T>) => boolean | string | void;
  rowClassName?: (row: T) => string | undefined;
  sort?: DataGridSort[];
  defaultSort?: DataGridSort[];
  onSortChange?: (sort: DataGridSort[]) => void;
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  filters?: DataGridFilterState;
  defaultFilters?: DataGridFilterState;
  onFiltersChange?: (filters: DataGridFilterState) => void;
  groupBy?: string | null;
  defaultGroupBy?: string | null;
  onGroupByChange?: (groupBy: string | null) => void;
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (selected: string[]) => void;
  columnState?: DataGridColumnState;
  defaultColumnState?: Partial<DataGridColumnState>;
  onColumnStateChange?: (state: DataGridColumnState) => void;
  density?: DataGridDensity;
  defaultDensity?: DataGridDensity;
  onDensityChange?: (density: DataGridDensity) => void;
  className?: string;
  children?: React.ReactNode;
};

const defaultWidthFor = <T,>(column: DataGridColumn<T>) =>
  column.width ?? (column.type === "boolean" ? 100 : column.type === "number" || column.type === "date" ? 130 : 180);

function DataGrid<T>({
  label,
  rows,
  columns,
  getRowId,
  getRowLabel,
  selectable = false,
  multiSort = true,
  locale = "en-US",
  loading = false,
  emptyState,
  virtualize = false,
  height,
  pageSize: initialPageSize,
  defaultPage = 0,
  onCellEdit,
  rowClassName,
  className,
  children,
  ...controlled
}: DataGridProps<T>) {
  const [sort, setSort] = useControllable(controlled.sort, controlled.defaultSort ?? [], controlled.onSortChange);
  const [query, setQuery] = useControllable(controlled.query, controlled.defaultQuery ?? "", controlled.onQueryChange);
  const [filters, setFilters] = useControllable(
    controlled.filters,
    controlled.defaultFilters ?? {},
    controlled.onFiltersChange,
  );
  const [groupBy, setGroupBy] = useControllable(
    controlled.groupBy,
    controlled.defaultGroupBy ?? null,
    controlled.onGroupByChange,
  );
  const [selected, setSelected] = useControllable(
    controlled.selected,
    controlled.defaultSelected ?? [],
    controlled.onSelectedChange,
  );
  const [columnStateValue, setColumnState] = useControllable(
    controlled.columnState,
    {
      order: controlled.defaultColumnState?.order ?? columns.map((column) => column.id),
      hidden: controlled.defaultColumnState?.hidden ?? columns.filter((column) => column.hidden).map((column) => column.id),
      pinned: controlled.defaultColumnState?.pinned ?? columns.filter((column) => column.pinned).map((column) => column.id),
      widths: controlled.defaultColumnState?.widths ?? {},
    },
    controlled.onColumnStateChange,
  );
  const [density, setDensity] = useControllable<DataGridDensity>(
    controlled.density,
    controlled.defaultDensity ?? "default",
    controlled.onDensityChange,
  );
  const [collapsed, setCollapsed] = React.useState<string[]>([]);
  const [menu, setMenu] = React.useState<string | null>(null);
  const [page, setPage] = React.useState(defaultPage);
  const [pageSize, setPageSize] = React.useState<number | null>(initialPageSize ?? null);

  const columnById = React.useMemo(() => new Map(columns.map((column) => [column.id, column])), [columns]);

  const columnState = React.useMemo<DataGridColumnState>(() => {
    const known = columnStateValue.order.filter((id) => columnById.has(id));
    const missing = columns.map((column) => column.id).filter((id) => !known.includes(id));
    return { ...columnStateValue, order: [...known, ...missing] };
  }, [columnStateValue, columnById, columns]);

  const visibleColumns = React.useMemo(() => {
    const shown = columnState.order
      .filter((id) => !columnState.hidden.includes(id))
      .map((id) => columnById.get(id)!)
      .filter(Boolean);
    const pinned = shown.filter((column) => columnState.pinned.includes(column.id));
    const rest = shown.filter((column) => !columnState.pinned.includes(column.id));
    return [...pinned, ...rest];
  }, [columnState, columnById]);
  const pinnedCount = visibleColumns.filter((column) => columnState.pinned.includes(column.id)).length;

  const filteredRows = React.useMemo(
    () => sortDataGridRows(filterDataGridRows(rows, columns, query, filters, locale), columns, sort),
    [rows, columns, query, filters, locale, sort],
  );

  const items = React.useMemo<DataGridItem<T>[]>(() => {
    const groupColumn = groupBy ? columnById.get(groupBy) : undefined;
    if (!groupColumn) return filteredRows.map((row) => ({ kind: "row", id: getRowId(row), row }));
    const groups = new Map<string, T[]>();
    for (const row of filteredRows) {
      const key = cellText(groupColumn, row, locale) || "None";
      const list = groups.get(key);
      if (list) list.push(row);
      else groups.set(key, [row]);
    }
    const result: DataGridItem<T>[] = [];
    for (const [value, list] of groups) {
      const id = `group${SEPARATOR}${value}`;
      result.push({ kind: "group", id, value, count: list.length, column: groupColumn });
      if (!collapsed.includes(id)) for (const row of list) result.push({ kind: "row", id: getRowId(row), row });
    }
    return result;
  }, [filteredRows, groupBy, columnById, collapsed, getRowId, locale]);

  const pageCount = pageSize ? Math.max(1, Math.ceil(items.length / pageSize)) : 1;
  const currentPage = Math.min(page, pageCount - 1);
  const pageItems = React.useMemo(
    () => (pageSize && !virtualize ? items.slice(currentPage * pageSize, (currentPage + 1) * pageSize) : items),
    [items, pageSize, currentPage, virtualize],
  );

  const rowById = React.useMemo(() => new Map(rows.map((row) => [getRowId(row), row])), [rows, getRowId]);

  const getEditor = React.useCallback(
    (_rowId: string, columnId: string): DataGridEditor | null => {
      const column = columnById.get(columnId);
      if (!onCellEdit || !column?.editable) return null;
      if (column.type === "boolean") return "toggle";
      if (column.options) return "select";
      return "text";
    },
    [columnById, onCellEdit],
  );

  const runEdit = React.useCallback(
    (rowId: string, columnId: string, text: string | null, reason: DataGridCellEdit<T>["reason"]): boolean | string => {
      const row = rowById.get(rowId);
      const column = columnById.get(columnId);
      if (!row || !column || !onCellEdit) return false;
      let value: DataGridValue;
      if (text === null) value = !column.value(row);
      else {
        const parsed = parseEdit(column, row, text);
        if ("error" in parsed) return parsed.error;
        value = parsed.value;
      }
      const result = onCellEdit({ row, rowId, column, columnId, value, text: text ?? String(value), reason });
      return result === undefined ? true : result;
    },
    [rowById, columnById, onCellEdit],
  );

  const gridColumns = React.useMemo(
    () => [...(selectable ? [SELECT_COLUMN] : []), ...visibleColumns.map((column) => column.id)],
    [selectable, visibleColumns],
  );
  const gridRows = React.useMemo(() => pageItems.map((item) => item.id), [pageItems]);
  const groupIds = React.useMemo(
    () => pageItems.filter((item) => item.kind === "group").map((item) => item.id),
    [pageItems],
  );

  const revealRef = React.useRef<((row: number) => void) | null>(null);

  const handle = usePrimitive(dataGridPrimitive, {
    rows: gridRows,
    groups: groupIds,
    columns: gridColumns,
    density,
    selectable,
    multiSort,
    pageSize: pageSize ?? 10,
    sort,
    onSortChange: (next) => {
      setSort(next);
      setPage(0);
    },
    selected,
    onSelectedChange: (next) => setSelected(next),
    columnState,
    onColumnStateChange: (next) => setColumnState(next),
    query,
    onQueryChange: (next) => {
      setQuery(next);
      setPage(0);
    },
    filters,
    onFiltersChange: (next) => {
      setFilters(next);
      setPage(0);
    },
    groupBy,
    onGroupByChange: (next) => {
      setGroupBy(next);
      setCollapsed([]);
      setPage(0);
    },
    collapsed,
    onCollapsedChange: (next) => setCollapsed(next),
    menu,
    onMenuChange: (next) => setMenu(next),
    getColumnInfo: (id) => {
      const column = columnById.get(id);
      if (!column) return undefined;
      return {
        label: column.header,
        sortable: column.sortable ?? true,
        hideable: column.hideable ?? true,
        resizable: column.resizable ?? true,
        pinnable: column.pinnable ?? true,
        minWidth: column.minWidth ?? 64,
        maxWidth: column.maxWidth ?? 640,
        defaultWidth: defaultWidthFor(column),
      };
    },
    getRowLabel: (id) => {
      if (id.startsWith(`group${SEPARATOR}`)) return id.slice(6);
      const row = rowById.get(id);
      return row && getRowLabel ? getRowLabel(row) : id;
    },
    getCellText: (rowId, columnId, purpose) => {
      const row = rowById.get(rowId);
      const column = columnById.get(columnId);
      if (!row || !column) return "";
      return purpose === "edit" ? editText(column, row, locale) : cellText(column, row, locale);
    },
    getEditor,
    onCellEdit: (rowId, columnId, text, details) => {
      const result = runEdit(rowId, columnId, text, details.reason);
      return result;
    },
    onCellToggle: (rowId, columnId) => runEdit(rowId, columnId, null, "enter-key"),
    reveal: (row) => revealRef.current?.(row),
  });

  const context: DataGridContextValue<T> = {
    handle,
    label,
    locale,
    columns,
    columnById,
    visibleColumns,
    pinnedCount,
    rows,
    filteredRows,
    items,
    pageItems,
    getRowId,
    rowById,
    selectable,
    editable: !!onCellEdit,
    loading,
    virtualize,
    height,
    emptyState,
    sort,
    query,
    filters,
    groupBy,
    collapsed,
    selected,
    columnState,
    menu,
    density,
    setDensity,
    page: currentPage,
    setPage,
    pageSize,
    setPageSize: (size) => {
      setPageSize(size);
      setPage(0);
    },
    pageCount,
    getEditor,
    rowClassName,
  };

  return (
    <DataGridContext.Provider value={context as unknown as DataGridContextValue}>
      <RevealContext.Provider value={revealRef}>
        <div className={cn("flex w-full min-w-0 flex-col gap-3", className)}>{children}</div>
      </RevealContext.Provider>
    </DataGridContext.Provider>
  );
}

const RevealContext = React.createContext<React.RefObject<((row: number) => void) | null> | null>(null);

const rowHeights: Record<DataGridDensity, number> = { compact: 32, default: 40, comfortable: 48 };

const cellBase = cn(
  "relative h-10 border-b px-3 text-start align-middle whitespace-nowrap outline-none",
  "group-data-[density=compact]/grid:h-8 group-data-[density=compact]/grid:px-2 group-data-[density=compact]/grid:text-xs",
  "group-data-[density=comfortable]/grid:h-12 group-data-[density=comfortable]/grid:px-4",
  "focus:outline-2 focus:-outline-offset-2 focus:outline-ring",
  "after:pointer-events-none after:absolute after:inset-0 after:border-primary",
  "data-[range-edge~=top]:after:border-t-2 data-[range-edge~=bottom]:after:border-b-2",
  "data-[range-edge~=left]:after:border-s-2 data-[range-edge~=right]:after:border-e-2",
);

const pinnedCell = cn(
  "sticky z-10 bg-background",
  "before:pointer-events-none before:absolute before:inset-0 before:-z-10",
  "group-hover/row:before:bg-muted/50 group-data-selected/row:before:bg-muted",
  "data-selected:before:bg-primary/10",
);

type DataGridTableProps = Omit<React.ComponentProps<"table">, "children"> & {
  containerClassName?: string;
};

function DataGridTable({ className, containerClassName, ...props }: DataGridTableProps) {
  const grid = useDataGrid();
  const { handle, label, visibleColumns, selectable, columnState, pinnedCount, pageItems, loading, virtualize, height } =
    grid;
  const scrollerRef = React.useRef<HTMLDivElement>(null);
  const revealRef = React.useContext(RevealContext);
  const rowHeight = rowHeights[grid.density];

  const widths = visibleColumns.map((column) => columnState.widths[column.id] ?? defaultWidthFor(column));
  const selectWidth = selectable ? 44 : 0;
  const totalWidth = widths.reduce((sum, width) => sum + width, selectWidth);
  const offsets: number[] = [];
  let left = selectWidth;
  visibleColumns.forEach((_, index) => {
    offsets.push(left);
    left += widths[index];
  });
  const hasPinned = pinnedCount > 0;
  const lastPinned = pinnedCount - 1;

  const virtual = useDataGridVirtualizer(virtualize, pageItems, rowHeight, scrollerRef, handle);

  React.useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => el.style.setProperty("--grid-viewport", `${el.clientWidth}px`));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    if (!revealRef) return;
    revealRef.current = (row) => {
      if (row <= 0) return;
      if (virtual) virtual.instance.scrollToIndex(row - 1);
    };
    return () => {
      revealRef.current = null;
    };
  }, [revealRef, virtual]);

  const description = usePart(handle, "instructions", {}, { children: instructions }, "span");

  const root = usePart(
    handle,
    "root",
    {},
    {
      ...props,
      "aria-label": label,
      "aria-busy": loading ? "true" : undefined,
      className: cn(
        "group/grid table-fixed border-separate border-spacing-0 text-sm",
        "data-[density=compact]:text-xs",
        className,
      ),
      style: { width: totalWidth, minWidth: "100%" },
      children: (
        <>
          <colgroup>
            {selectable && <col style={{ width: selectWidth }} />}
            {visibleColumns.map((column, index) => (
              <col key={column.id} style={{ width: widths[index] }} />
            ))}
          </colgroup>
          <thead>
            <Parts.Row value={HEADER_ROW} index={0}>
              {selectable && <DataGridSelectAllHeader sticky={hasPinned} />}
              {visibleColumns.map((column, index) => (
                <DataGridColumnHeader
                  key={`${column.id}:${index}`}
                  column={column}
                  col={index + (selectable ? 1 : 0)}
                  pinned={index <= lastPinned}
                  lastPinned={index === lastPinned}
                  left={offsets[index]}
                />
              ))}
            </Parts.Row>
          </thead>
          <tbody>
            {loading ? (
              <DataGridLoadingRows rowHeight={rowHeight} />
            ) : pageItems.length === 0 ? (
              <tr>
                <td colSpan={visibleColumns.length + (selectable ? 1 : 0)} className="border-b p-0">
                  <div className="sticky start-0 flex min-h-40 w-(--grid-viewport,100%) items-center justify-center px-4 py-8 text-center text-sm whitespace-normal text-muted-foreground">
                    {grid.emptyState ?? "No results."}
                  </div>
                </td>
              </tr>
            ) : virtual ? (
              <>
                {virtual.before > 0 && (
                  <tr aria-hidden="true">
                    <td style={{ height: virtual.before }} colSpan={visibleColumns.length + (selectable ? 1 : 0)} />
                  </tr>
                )}
                {virtual.items.map((item) =>
                  pageItems[item.index] ? (
                    <DataGridBodyRow
                      key={pageItems[item.index].id}
                      item={pageItems[item.index]}
                      index={item.index + 1}
                      widths={offsets}
                      hasPinned={hasPinned}
                      lastPinned={lastPinned}
                    />
                  ) : null,
                )}
                {virtual.after > 0 && (
                  <tr aria-hidden="true">
                    <td style={{ height: virtual.after }} colSpan={visibleColumns.length + (selectable ? 1 : 0)} />
                  </tr>
                )}
              </>
            ) : (
              pageItems.map((item, index) => (
                <DataGridBodyRow
                  key={item.id}
                  item={item}
                  index={index + 1}
                  widths={offsets}
                  hasPinned={hasPinned}
                  lastPinned={lastPinned}
                />
              ))
            )}
          </tbody>
        </>
      ),
    },
    "table",
  );

  return (
    <div
      ref={scrollerRef}
      data-grid-scroller=""
      className={cn(
        "relative w-full overflow-auto rounded-lg border bg-background",
        "[&_tbody_tr:last-child>td]:border-b-0",
        containerClassName,
      )}
      style={height !== undefined ? { maxHeight: height } : undefined}
    >
      {root}
      {description}
    </div>
  );
}

function useDataGridVirtualizer(
  enabled: boolean,
  items: readonly { id: string }[],
  rowHeight: number,
  scrollerRef: React.RefObject<HTMLDivElement | null>,
  handle: DataGridHandle,
) {
  const itemsRef = React.useRef(items);
  const heightRef = React.useRef(rowHeight);
  const handleRef = React.useRef(handle);
  React.useLayoutEffect(() => {
    itemsRef.current = items;
    heightRef.current = rowHeight;
    handleRef.current = handle;
  });

  const instance = React.useMemo(
    () =>
      enabled
        ? createVirtualizer({
            count: () => itemsRef.current.length,
            estimate: () => heightRef.current,
            key: (index) => itemsRef.current[index]?.id ?? String(index),
            overscan: 6,
            scrollMargin: heightRef.current,
            keep: () => {
              const active = handleRef.current.state.active;
              return active && active.row > 0 ? [active.row - 1] : [];
            },
          })
        : null,
    [enabled],
  );

  const subscribe = React.useCallback(
    (listener: () => void) => (instance ? instance.subscribe(listener) : () => undefined),
    [instance],
  );
  const empty = React.useMemo(() => [] as ReturnType<NonNullable<typeof instance>["items"]>, []);
  const virtualItems = React.useSyncExternalStore(
    subscribe,
    () => (instance ? instance.items() : empty),
    () => empty,
  );

  React.useEffect(() => {
    if (!instance || !scrollerRef.current) return;
    return instance.connect(scrollerRef.current);
  }, [instance, scrollerRef]);

  React.useEffect(() => {
    if (!instance) return;
    instance.reset();
    instance.refresh();
  }, [instance, items, rowHeight]);

  if (!instance) return null;
  const first = virtualItems[0];
  const last = virtualItems[virtualItems.length - 1];
  const total = items.length * rowHeight;
  const before = first ? first.start : 0;
  const after = last ? Math.max(0, total - (last.start + last.size)) : total;
  return { instance, items: virtualItems, before: Math.max(0, before), after };
}

function DataGridLoadingRows({ rowHeight }: { rowHeight: number }) {
  const { visibleColumns, selectable } = useDataGrid();
  return (
    <>
      {Array.from({ length: 6 }, (_, row) => (
        <tr key={row} aria-hidden="true">
          {selectable && (
            <td className="border-b px-3" style={{ height: rowHeight }}>
              <Skeleton className="size-4 rounded-sm" />
            </td>
          )}
          {visibleColumns.map((column, col) => (
            <td key={column.id} className="border-b px-3" style={{ height: rowHeight }}>
              <Skeleton className={cn("h-3.5", (row + col) % 3 === 0 ? "w-3/5" : (row + col) % 3 === 1 ? "w-4/5" : "w-2/5")} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

function DataGridSelectAllHeader({ sticky }: { sticky: boolean }) {
  const { selected, pageItems, selectable, handle } = useDataGrid();
  if (!selectable) return null;
  const ids = pageItems.filter((item) => item.kind === "row").map((item) => item.id);
  const count = ids.filter((id) => selected.includes(id)).length;
  const checked = ids.length > 0 && count === ids.length ? true : count > 0 ? "indeterminate" : false;
  return (
    <Parts.HeaderCell
      value={`${HEADER_ROW}${SEPARATOR}${SELECT_COLUMN}`}
      row={0}
      col={0}
      rowId={HEADER_ROW}
      colId={SELECT_COLUMN}
      className={cn(
        cellBase,
        "sticky top-0 z-20 bg-muted px-0 group-data-[density=compact]/grid:px-0 group-data-[density=comfortable]/grid:px-0",
        sticky && "start-0 z-30",
      )}
    >
      <div className="flex items-center justify-center">
        <Checkbox
          tabIndex={-1}
          checked={checked}
          aria-label="Select all rows"
          className="data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground data-[state=indeterminate]:before:h-0.5 data-[state=indeterminate]:before:w-2 data-[state=indeterminate]:before:rounded-full data-[state=indeterminate]:before:bg-current data-[state=indeterminate]:[&_svg]:hidden"
          onMouseDown={(event) => event.preventDefault()}
          onClick={(event) => {
            event.preventDefault();
            handle.api.toggleAll(event.nativeEvent);
          }}
        />
      </div>
    </Parts.HeaderCell>
  );
}

function DataGridColumnHeader<T>({
  column,
  col,
  pinned,
  lastPinned,
  left,
}: {
  column: DataGridColumn<T>;
  col: number;
  pinned: boolean;
  lastPinned: boolean;
  left: number;
}) {
  const grid = useDataGrid<T>();
  const { handle, menu, columnState } = grid;
  const sortable = column.sortable ?? true;
  const resizable = column.resizable ?? true;
  const isPinned = columnState.pinned.includes(column.id);
  const visibleIds = grid.visibleColumns.map((c) => c.id);
  const at = visibleIds.indexOf(column.id);
  const sameZone = (id?: string) => !!id && columnState.pinned.includes(id) === isPinned;
  const canMoveLeft = sameZone(visibleIds[at - 1]);
  const canMoveRight = sameZone(visibleIds[at + 1]);
  const groupable = column.groupable ?? !!column.options;
  const api = handle.api;
  const details = { reason: "column-menu" } as Details;

  return (
    <Parts.HeaderCell
      value={`${HEADER_ROW}${SEPARATOR}${column.id}`}
      row={0}
      col={col}
      rowId={HEADER_ROW}
      colId={column.id}
      className={cn(
        cellBase,
        "group/header sticky top-0 z-20 bg-muted pe-1 font-medium text-muted-foreground select-none",
        "group-data-[density=compact]/grid:pe-1 group-data-[density=comfortable]/grid:pe-1",
        sortable && "cursor-pointer hover:text-foreground",
        "data-sorted:text-foreground",
        pinned && "z-30",
        lastPinned && "shadow-[inset_-1px_0_0_var(--border)]",
        column.headerClassName,
      )}
      style={pinned ? { insetInlineStart: left } : undefined}
    >
      {(state) => (
        <div className="flex min-w-0 items-center gap-1">
          <span className={cn("min-w-0 flex-1 truncate", (column.align ?? (column.type === "number" ? "end" : "start")) === "end" && "text-end")}>{column.header}</span>
          {sortable && state.sorted && (
            <span className="flex shrink-0 items-center gap-0.5 text-foreground">
              {state.sorted === "asc" ? (
                <ArrowUpIcon aria-hidden="true" className="size-3.5" />
              ) : (
                <ArrowDownIcon aria-hidden="true" className="size-3.5" />
              )}
              {grid.sort.length > 1 && <span className="text-[10px] tabular-nums">{state.sortIndex + 1}</span>}
            </span>
          )}
          <DropdownMenu open={menu === column.id} onOpenChange={(open) => api.openMenu(open ? column.id : null)}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                tabIndex={-1}
                aria-label={`${column.header} column options`}
                className={cn(
                  "shrink-0 text-muted-foreground opacity-0 group-hover/header:opacity-100 group-focus/header:opacity-100 focus-visible:opacity-100 aria-expanded:opacity-100",
                  "pointer-coarse:opacity-100",
                )}
              >
                <EllipsisVerticalIcon aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-48"
              onCloseAutoFocus={(event: Event) => {
                event.preventDefault();
                api.focusHeader(column.id);
              }}
            >
              {sortable && (
                <DropdownMenuGroup>
                  <DropdownMenuItem onSelect={() => api.sortBy(column.id, "asc")}>
                    <ArrowUpIcon aria-hidden="true" />
                    Sort ascending
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => api.sortBy(column.id, "desc")}>
                    <ArrowDownIcon aria-hidden="true" />
                    Sort descending
                  </DropdownMenuItem>
                  {state.sorted && (
                    <DropdownMenuItem onSelect={() => api.sortBy(column.id, "none")}>
                      <ArrowUpDownIcon aria-hidden="true" />
                      Clear sort
                    </DropdownMenuItem>
                  )}
                </DropdownMenuGroup>
              )}
              {sortable && <DropdownMenuSeparator />}
              <DropdownMenuGroup>
                {(column.pinnable ?? true) && (
                  <DropdownMenuItem onSelect={() => api.pinColumn(column.id, !isPinned, details)}>
                    {isPinned ? <PinOffIcon aria-hidden="true" /> : <PinIcon aria-hidden="true" />}
                    {isPinned ? "Unpin column" : "Pin column"}
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem disabled={!canMoveLeft} onSelect={() => api.moveColumn(column.id, -1, details)}>
                  <ArrowLeftIcon aria-hidden="true" />
                  Move left
                </DropdownMenuItem>
                <DropdownMenuItem disabled={!canMoveRight} onSelect={() => api.moveColumn(column.id, 1, details)}>
                  <ArrowRightIcon aria-hidden="true" />
                  Move right
                </DropdownMenuItem>
                {resizable && (
                  <>
                    <DropdownMenuItem
                      onSelect={(event) => {
                        event.preventDefault();
                        api.resize(column.id, 32, details);
                      }}
                    >
                      <MoveHorizontalIcon aria-hidden="true" />
                      Wider
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={(event) => {
                        event.preventDefault();
                        api.resize(column.id, -32, details);
                      }}
                    >
                      <MoveHorizontalIcon aria-hidden="true" className="scale-x-75" />
                      Narrower
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuGroup>
              {(groupable || (column.hideable ?? true)) && <DropdownMenuSeparator />}
              {groupable && (
                <DropdownMenuItem onSelect={() => api.groupBy(grid.groupBy === column.id ? null : column.id)}>
                  <LayersIcon aria-hidden="true" />
                  {grid.groupBy === column.id ? "Stop grouping" : "Group by column"}
                </DropdownMenuItem>
              )}
              {(column.hideable ?? true) && (
                <DropdownMenuItem onSelect={() => api.setColumnVisible(column.id, false, details)}>
                  <EyeOffIcon aria-hidden="true" />
                  Hide column
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          {resizable && (
            <Parts.ColumnResizer
              value={column.id}
              className={cn(
                "absolute inset-y-0 end-0 z-10 w-2 cursor-col-resize touch-none",
                "after:absolute after:inset-y-2 after:end-0 after:w-px after:bg-border after:transition-colors",
                "hover:after:inset-y-0 hover:after:bg-primary data-resizing:after:inset-y-0 data-resizing:after:bg-primary",
              )}
            />
          )}
        </div>
      )}
    </Parts.HeaderCell>
  );
}

function DataGridBodyRow<T>({
  item,
  index,
  widths,
  hasPinned,
  lastPinned,
}: {
  item: DataGridItem<T>;
  index: number;
  widths: number[];
  hasPinned: boolean;
  lastPinned: number;
}) {
  const grid = useDataGrid<T>();
  const { visibleColumns, selectable, selected } = grid;

  if (item.kind === "group") {
    const open = !grid.collapsed.includes(item.id);
    return (
      <Parts.Row value={item.id} index={index} className="group/row bg-muted/30">
        <Parts.Cell
          key={`${item.id}:${index}`}
          value={cellKey(item.id, "__group")}
          row={index}
          col={0}
          rowId={item.id}
          colId={selectable ? SELECT_COLUMN : (visibleColumns[0]?.id ?? "")}
          colSpan={visibleColumns.length + (selectable ? 1 : 0)}
          className={cn(cellBase, "cursor-pointer font-medium")}
          onClick={() => grid.handle.api.toggleGroup(item.id)}
        >
          <div className="sticky start-3 flex w-max items-center gap-2">
            <ChevronRightIcon
              aria-hidden="true"
              className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-90")}
            />
            <span className="text-muted-foreground">{item.column.header}:</span>
            <span>{item.value}</span>
            <Badge variant="secondary" className="tabular-nums">
              {item.count}
            </Badge>
          </div>
        </Parts.Cell>
      </Parts.Row>
    );
  }

  const isSelected = selected.includes(item.id);
  return (
    <Parts.Row
      value={item.id}
      index={index}
      className={cn("group/row hover:bg-muted/50 data-selected:bg-muted", grid.rowClassName?.(item.row))}
    >
      {selectable && (
        <Parts.Cell
          key={`${SELECT_COLUMN}:${index}`}
          value={cellKey(item.id, SELECT_COLUMN)}
          row={index}
          col={0}
          rowId={item.id}
          colId={SELECT_COLUMN}
          className={cn(
            cellBase,
            "px-0 group-data-[density=compact]/grid:px-0 group-data-[density=comfortable]/grid:px-0",
            hasPinned && cn(pinnedCell, "start-0"),
          )}
        >
          <div className="flex items-center justify-center">
            <Checkbox
              tabIndex={-1}
              checked={isSelected}
              aria-label={`Select row ${index}`}
              onMouseDown={(event) => event.preventDefault()}
              onClick={(event) => {
                event.preventDefault();
                grid.handle.api.toggleRow(item.id, event.nativeEvent);
              }}
            />
          </div>
        </Parts.Cell>
      )}
      {visibleColumns.map((column, at) => (
        <DataGridBodyCell
          key={`${column.id}:${index}:${at}`}
          row={item.row}
          rowId={item.id}
          column={column}
          rowIndex={index}
          col={at + (selectable ? 1 : 0)}
          pinned={at <= lastPinned}
          lastPinned={at === lastPinned}
          left={widths[at]}
        />
      ))}
    </Parts.Row>
  );
}

function DataGridBodyCell<T>({
  row,
  rowId,
  column,
  rowIndex,
  col,
  pinned,
  lastPinned,
  left,
}: {
  row: T;
  rowId: string;
  column: DataGridColumn<T>;
  rowIndex: number;
  col: number;
  pinned: boolean;
  lastPinned: boolean;
  left: number;
}) {
  const grid = useDataGrid<T>();
  const editor = grid.getEditor(rowId, column.id);
  const align = column.align ?? (column.type === "number" ? "end" : "start");
  const content = column.cell ? column.cell(row) : cellText(column, row, grid.locale);

  return (
    <Parts.Cell
      value={cellKey(rowId, column.id)}
      row={rowIndex}
      col={col}
      rowId={rowId}
      colId={column.id}
      className={cn(
        cellBase,
        "data-selected:bg-primary/10",
        align === "end" && "text-end tabular-nums",
        align === "center" && "text-center",
        editor && "cursor-cell",
        pinned && pinnedCell,
        lastPinned && "shadow-[inset_-1px_0_0_var(--border)]",
        column.className,
      )}
      style={pinned ? { insetInlineStart: left } : undefined}
    >
      {(state) =>
        state.editing && editor === "text" ? (
          <>
            <Parts.CellInput
              rowId={rowId}
              colId={column.id}
              aria-label={`Edit ${column.header}`}
              inputMode={column.type === "number" ? "decimal" : undefined}
              className={cn(
                "absolute inset-0 z-10 size-full bg-background px-3 text-sm outline-2 -outline-offset-2 outline-ring",
                "group-data-[density=compact]/grid:px-2 group-data-[density=compact]/grid:text-xs",
                "aria-invalid:outline-destructive",
                align === "end" && "text-end",
              )}
            />
            {state.error && (
              <span className="absolute start-0 top-full z-20 mt-1 rounded-md bg-destructive px-2 py-1 text-xs font-medium text-white shadow-md">
                {state.error}
              </span>
            )}
          </>
        ) : state.editing && editor === "select" ? (
          <DataGridSelectEditor column={column} row={row} rowId={rowId} />
        ) : (
          <div className={cn("truncate", align === "end" && "flex justify-end", align === "center" && "flex justify-center")}>
            {content}
          </div>
        )
      }
    </Parts.Cell>
  );
}

function DataGridSelectEditor<T>({ column, row, rowId }: { column: DataGridColumn<T>; row: T; rowId: string }) {
  const { handle } = useDataGrid<T>();
  const current = String(column.value(row) ?? "");
  return (
    <Select
      defaultOpen
      value={current}
      onValueChange={(value: string | null) => handle.api.choose(rowId, column.id, value ?? "")}
      onOpenChange={(open: boolean) => {
        if (!open) handle.api.cancelEdit(rowId, column.id);
      }}
    >
      <SelectTrigger
        size="sm"
        aria-label={`Edit ${column.header}`}
        className="absolute inset-0 z-10 h-full! w-full rounded-none border-0 bg-background shadow-none outline-2 -outline-offset-2 outline-ring focus-visible:ring-0"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        position="popper"
        onCloseAutoFocus={(event: Event) => event.preventDefault()}
      >
        {column.options?.map((option) => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function DataGridSearch({ className, placeholder = "Search...", ...props }: React.ComponentProps<typeof InputGroupInput>) {
  const { handle, query, label } = useDataGrid();
  return (
    <InputGroup className={cn("w-full sm:max-w-64", className)}>
      <InputGroupAddon>
        <SearchIcon aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        aria-label={`Search ${label}`}
        placeholder={placeholder}
        value={query}
        onChange={(event) => handle.api.search(event.target.value, event.nativeEvent)}
        {...props}
      />
    </InputGroup>
  );
}

function DataGridFilter({ column: columnId, title }: { column: string; title?: string }) {
  const { handle, columnById, filters, rows } = useDataGrid();
  const column = columnById.get(columnId);
  const counts = React.useMemo(() => {
    const map = new Map<string, number>();
    if (!column) return map;
    for (const row of rows) {
      const key = String(column.value(row) ?? "");
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [rows, column]);
  if (!column) return null;
  const options = column.options ?? Array.from(counts.keys()).sort();
  const values = filters[columnId] ?? [];
  const name = title ?? column.header;

  const toggle = (option: string, event?: Event) => {
    const next = values.includes(option) ? values.filter((v) => v !== option) : [...values, option];
    handle.api.filterColumn(columnId, next, event);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="border-dashed">
          <PlusCircleIcon aria-hidden="true" />
          {name}
          {values.length > 0 && (
            <>
              <Separator orientation="vertical" className="mx-0.5 h-4" />
              <Badge variant="secondary" className="rounded-sm px-1 font-normal lg:hidden">
                {values.length}
              </Badge>
              <span className="hidden gap-1 lg:flex">
                {values.length > 2 ? (
                  <Badge variant="secondary" className="rounded-sm px-1 font-normal">
                    {values.length} selected
                  </Badge>
                ) : (
                  values.map((value) => (
                    <Badge key={value} variant="secondary" className="rounded-sm px-1 font-normal">
                      {value}
                    </Badge>
                  ))
                )}
              </span>
            </>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-0" align="start">
        <Command>
          <CommandInput placeholder={name} aria-label={`Filter ${name} options`} />
          <CommandList>
            <CommandEmpty>No options found.</CommandEmpty>
            <CommandGroup>
              {options.map((option) => {
                const checked = values.includes(option);
                return (
                  <CommandItem key={option} value={option} onSelect={() => toggle(option)}>
                    <Checkbox checked={checked} tabIndex={-1} aria-hidden="true" className="pointer-events-none" />
                    <span className="flex-1 truncate">{option}</span>
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">{counts.get(option) ?? 0}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
            {values.length > 0 && (
              <>
                <CommandSeparator />
                <CommandGroup>
                  <CommandItem onSelect={() => handle.api.filterColumn(columnId, [])} className="justify-center text-center">
                    Clear filter
                  </CommandItem>
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function DataGridFilters() {
  const { columns, filters, query, handle } = useDataGrid();
  const filterable = columns.filter((column) => column.filterable ?? !!column.options);
  const active = query.length > 0 || Object.values(filters).some((values) => values.length > 0);
  return (
    <>
      {filterable.map((column) => (
        <DataGridFilter key={column.id} column={column.id} />
      ))}
      {active && (
        <Button variant="ghost" size="sm" onClick={(event) => handle.api.clearFilters(event.nativeEvent)}>
          Reset
          <XIcon aria-hidden="true" />
        </Button>
      )}
    </>
  );
}

function DataGridGroupBy({ className }: { className?: string }) {
  const { columns, groupBy, handle } = useDataGrid();
  const groupable = columns.filter((column) => column.groupable ?? !!column.options);
  if (groupable.length === 0) return null;
  return (
    <Select value={groupBy ?? "none"} onValueChange={(value: string | null) => handle.api.groupBy(value === "none" ? null : value)}>
      <SelectTrigger size="sm" aria-label="Group rows by" className={cn("w-40", className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" align="end">
        <SelectItem value="none">No grouping</SelectItem>
        {groupable.map((column) => (
          <SelectItem key={column.id} value={column.id}>
            By {column.header.toLowerCase()}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function DataGridViewMenu({ density: showDensity = true }: { density?: boolean }) {
  const { columns, columnState, handle, density, setDensity } = useDataGrid();
  const hideable = columns.filter((column) => column.hideable ?? true);
  const details = { reason: "item-press" } as Details;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <Settings2Icon aria-hidden="true" />
          View
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Columns</DropdownMenuLabel>
          {hideable.map((column) => (
            <DropdownMenuCheckboxItem
              key={column.id}
              checked={!columnState.hidden.includes(column.id)}
              onCheckedChange={(checked) => handle.api.setColumnVisible(column.id, checked, details)}
              onSelect={(event) => event.preventDefault()}
            >
              {column.header}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuGroup>
        {showDensity && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>Density</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={density} onValueChange={(value) => setDensity(value as DataGridDensity)}>
                <DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="default">Default</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="comfortable">Comfortable</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function DataGridExport({ filename = "data", children = "Export" }: { filename?: string; children?: React.ReactNode }) {
  const { filteredRows, visibleColumns, locale } = useDataGrid();
  const download = () => {
    const csv = dataGridToCSV(filteredRows, visibleColumns, locale);
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filename}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    announce(`Exported ${filteredRows.length} rows`);
  };
  return (
    <Button variant="outline" size="sm" onClick={download}>
      <DownloadIcon aria-hidden="true" />
      {children}
    </Button>
  );
}

function DataGridSelection({ className, children }: { className?: string; children?: React.ReactNode }) {
  const { selected, handle } = useDataGrid();
  if (selected.length === 0) return null;
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <span className="text-sm font-medium tabular-nums">{selected.length} selected</span>
      {children}
      <Button variant="ghost" size="sm" onClick={(event) => handle.api.clearSelection(event.nativeEvent)}>
        Clear selection
      </Button>
    </div>
  );
}

function DataGridToolbar({
  search = true,
  filters = true,
  groupBy = false,
  view = true,
  exportFilename,
  selectionActions,
  className,
  children,
}: {
  search?: boolean;
  filters?: boolean;
  groupBy?: boolean;
  view?: boolean;
  exportFilename?: string;
  selectionActions?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}) {
  const { selected } = useDataGrid();
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex flex-wrap items-center gap-2">
        {search && <DataGridSearch />}
        {filters && <DataGridFilters />}
        <div className="ms-auto flex flex-wrap items-center gap-2">
          {children}
          {groupBy && <DataGridGroupBy />}
          {view && <DataGridViewMenu />}
          {exportFilename && <DataGridExport filename={exportFilename} />}
        </div>
      </div>
      {selected.length > 0 && (
        <DataGridSelection className="rounded-lg border bg-muted/40 px-3 py-1.5">{selectionActions}</DataGridSelection>
      )}
    </div>
  );
}

function DataGridPagination({ pageSizes = [10, 20, 50], className }: { pageSizes?: number[]; className?: string }) {
  const { page, pageCount, setPage, pageSize, setPageSize, items, selected, selectable } = useDataGrid();
  if (!pageSize) return null;
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm", className)}>
      <div className="text-muted-foreground tabular-nums">
        {selectable ? `${selected.length} of ${items.length} row(s) selected` : `${items.length} row(s)`}
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <div className="flex items-center gap-2">
          <span className="hidden font-medium sm:inline">Rows per page</span>
          <Select value={String(pageSize)} onValueChange={(value: string | null) => setPageSize(Number(value))}>
            <SelectTrigger size="sm" aria-label="Rows per page" className="w-18">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper" side="top">
              {pageSizes.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="font-medium tabular-nums">
          Page {page + 1} of {pageCount}
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            className="hidden sm:inline-flex"
            aria-label="First page"
            disabled={page === 0}
            onClick={() => setPage(0)}
          >
            <ChevronsLeftIcon aria-hidden="true" />
          </Button>
          <Button variant="outline" size="icon-sm" aria-label="Previous page" disabled={page === 0} onClick={() => setPage(page - 1)}>
            <ChevronLeftIcon aria-hidden="true" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Next page"
            disabled={page >= pageCount - 1}
            onClick={() => setPage(page + 1)}
          >
            <ChevronRightIcon aria-hidden="true" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            className="hidden sm:inline-flex"
            aria-label="Last page"
            disabled={page >= pageCount - 1}
            onClick={() => setPage(pageCount - 1)}
          >
            <ChevronsRightIcon aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function DataGridStatus({ className }: { className?: string }) {
  const { items, rows, filteredRows, selected, locale } = useDataGrid();
  const format = new Intl.NumberFormat(locale);
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground tabular-nums", className)}>
      <span>
        {filteredRows.length === rows.length
          ? `${format.format(rows.length)} rows`
          : `${format.format(filteredRows.length)} of ${format.format(rows.length)} rows`}
        {items.length !== filteredRows.length && ` in ${format.format(items.length - filteredRows.length)} groups`}
      </span>
      {selected.length > 0 && <span>{format.format(selected.length)} selected</span>}
    </div>
  );
}

export {
  DataGrid,
  DataGridExport,
  DataGridFilter,
  DataGridFilters,
  DataGridGroupBy,
  DataGridPagination,
  DataGridSearch,
  DataGridSelection,
  DataGridStatus,
  DataGridTable,
  DataGridToolbar,
  DataGridViewMenu,
  dataGridPrimitive,
  dataGridToCSV,
  filterDataGridRows,
  sortDataGridRows,
  useDataGrid,
};
export type {
  DataGridCellEdit,
  DataGridColumn,
  DataGridColumnState,
  DataGridColumnType,
  DataGridDensity,
  DataGridFilterState,
  DataGridProps,
  DataGridSort,
  DataGridValue,
};
