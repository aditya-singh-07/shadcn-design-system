"use client";

import { useMemo, useState, type SyntheticEvent } from "react";
import {
  AlertTriangleIcon,
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  BarChart3Icon,
  CalendarIcon,
  CarIcon,
  CheckCircle2Icon,
  CheckSquareIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CopyIcon,
  DownloadIcon,
  FileTextIcon,
  GitBranchIcon,
  KanbanIcon,
  LayersIcon,
  ListFilterIcon,
  ListIcon,
  MergeIcon,
  MoreHorizontalIcon,
  MoveRightIcon,
  PhoneIcon,
  PlusIcon,
  RotateCcwIcon,
  SearchIcon,
  Settings2Icon,
  SplitIcon,
  Trash2Icon,
  WrenchIcon,
  XIcon,
  ZapIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import {
  KanbanBoard,
  KanbanCard,
  KanbanCards,
  KanbanHeader,
  KanbanProvider,
} from "@/components/ui/kanban";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import {
  COLUMN_COLORS,
  DEFAULT_BOARD_CONFIG,
  createInitialItems,
  type BoardColumn,
  type BoardConfig,
  type CardAccentPosition,
  type CardColorBy,
  type CardDensity,
  type CardFieldKey,
  type ColumnSize,
  type ItemKind,
  type QuickFilter,
  type SearchBy,
  type SwimlaneBy,
  type WorkItem,
  type WorkflowActionType,
  type WorkflowRule,
} from "./data";
import { WorkflowFlow } from "./workflow-flow";

const stop = (event: SyntheticEvent) => event.stopPropagation();
const dndGuard = {
  onMouseDown: stop,
  onTouchStart: stop,
  onKeyDown: stop,
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const COLUMN_SIZE_CLASS: Record<ColumnSize, string> = {
  compact: "auto-cols-[17rem]",
  default: "auto-cols-[19.5rem]",
  wide: "auto-cols-[22.5rem]",
};

const CARD_DENSITY_CLASS: Record<CardDensity, string> = {
  compact: "gap-1.5 p-2.5",
  standard: "gap-2.5 p-3",
  detailed: "gap-3 p-3.5",
};

const FIELD_LABELS: Record<CardFieldKey, string> = {
  reference: "Reference # & status",
  value: "Value & discount",
  vehicle: "Vehicle & registration",
  phone: "Phone & Bill-to",
  subStatus: "Order Sub Status",
  tags: "Tags, Credit & Counter sale",
  documents: "Repair Order / Invoice / Warranty",
  alert: "Delay / No-Show badge",
  createdBy: "Created by",
  deliveryDate: "Delivery / slot date",
};

const getColumn = (id: string, columns: BoardColumn[]): BoardColumn =>
  columns.find(
    (c) => c.id === id || c.mergedColumns?.some((m) => m.id === id)
  ) ?? columns[0];

const resolveColumnId = (id: string, columns: BoardColumn[]): string =>
  getColumn(id, columns).id;

function getCardAccentClass(
  colorBy: CardColorBy,
  position: CardAccentPosition,
  col: BoardColumn
): string | undefined {
  if (colorBy === "none") return undefined;
  const sideClass = position === "left" ? "border-l-[3px]" : "border-t-2";
  const color = COLUMN_COLORS.find((c) => c.dot === col.dot);
  if (!color) return undefined;
  return cn(sideClass, position === "left" ? color.borderL : color.borderT);
}

function matchesQuickFilter(item: WorkItem, filter: QuickFilter): boolean {
  if (filter.kind === "custom") {
    const q = (filter.query ?? "").trim().toLowerCase();
    if (!q) return true;
    return [
      item.reference,
      item.customerName,
      item.vehicle,
      item.registration,
      item.createdBy,
      item.tags.join(" "),
    ]
      .join(" ")
      .toLowerCase()
      .includes(q);
  }
  switch (filter.id) {
    case "appointments":
      return item.kind === "appointment";
    case "orders":
      return item.kind === "order";
    default:
      return true;
  }
}

function applyRulesToItem(
  item: WorkItem,
  targetColumn: string,
  config: BoardConfig,
  nextOrderNumRef: { current: number }
): WorkItem {
  const targetCol = getColumn(targetColumn, config.columns);
  let next: WorkItem = { ...item, column: targetColumn };

  if (
    config.autoConvertAppointmentToOrder &&
    next.kind === "appointment" &&
    targetCol.group === "order"
  ) {
    next = {
      ...next,
      kind: "order",
      reference: `#${nextOrderNumRef.current++}`,
      statusTag: "CREATED",
      alertLabel: undefined,
    };
  }

  for (const rule of config.workflowRules) {
    if (!rule.enabled || rule.triggerStageId !== targetColumn) continue;
    if (rule.actionType === "set_status_tag" && rule.actionValue) {
      next = { ...next, statusTag: rule.actionValue };
    } else if (rule.actionType === "set_sub_status" && rule.actionValue) {
      next = { ...next, subStatus: rule.actionValue };
    } else if (rule.actionType === "add_tag" && rule.actionValue) {
      if (!next.tags.includes(rule.actionValue)) {
        next = { ...next, tags: [...next.tags, rule.actionValue] };
      }
    } else if (rule.actionType === "clear_alert") {
      next = {
        ...next,
        delayed: false,
        alertLabel: undefined,
        alertTone: undefined,
      };
    } else if (
      rule.actionType === "convert_to_order" &&
      next.kind === "appointment"
    ) {
      next = {
        ...next,
        kind: "order",
        reference: `#${nextOrderNumRef.current++}`,
        statusTag: "CREATED",
        alertLabel: undefined,
      };
    }
  }

  return next;
}

function mergeVisibleItems(
  all: WorkItem[],
  visible: WorkItem[],
  config: BoardConfig,
  onBlocked: (msg: string) => void
): WorkItem[] {
  const visibleIds = new Set(visible.map((item) => item.id));
  const queue = [...visible];
  const nextOrderNumRef = { current: 1402 + all.length };

  return all.map((item) => {
    if (!visibleIds.has(item.id)) return item;
    const updated = queue.shift()!;
    const currentResolved = resolveColumnId(item.column, config.columns);
    const targetColumn =
      updated.column === currentResolved ? item.column : updated.column;

    if (targetColumn !== item.column && config.enforceTransitions) {
      const allowed = config.transitions[currentResolved] ?? [];
      if (!allowed.includes(targetColumn)) {
        const fromName = getColumn(currentResolved, config.columns).name;
        const toName = getColumn(targetColumn, config.columns).name;
        onBlocked(
          `Workflow blocked: "${fromName}" cannot move directly to "${toName}".`
        );
        return item;
      }
    }

    if (targetColumn !== item.column) {
      return applyRulesToItem(updated, targetColumn, config, nextOrderNumRef);
    }

    return {
      ...updated,
      column: targetColumn,
    };
  });
}

type SwimlaneDef = {
  id: string;
  title: string;
  items: WorkItem[];
};

export default function KanbanBoard5() {
  const [items, setItems] = useState<WorkItem[]>(() => createInitialItems());
  const [config, setConfig] = useState<BoardConfig>(DEFAULT_BOARD_CONFIG);
  const [view, setView] = useState<"board" | "list">("board");
  const [search, setSearch] = useState("");
  const [searchBy, setSearchBy] = useState<SearchBy>("customer");
  const [activeQuickFilters, setActiveQuickFilters] = useState<string[]>([]);
  const [collapsedSwimlanes, setCollapsedSwimlanes] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [inlineCreateCol, setInlineCreateCol] = useState<string | null>(null);
  const [inlineCustomer, setInlineCustomer] = useState("");
  const [inlineVehicle, setInlineVehicle] = useState("");
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState("columns");
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [workflowNotice, setWorkflowNotice] = useState<string | null>(null);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Workflow builder temp state
  const [wfFromStage, setWfFromStage] = useState("open");
  const [newRuleTrigger, setNewRuleTrigger] = useState("wip");
  const [newRuleAction, setNewRuleAction] =
    useState<WorkflowActionType>("set_status_tag");
  const [newRuleValue, setNewRuleValue] = useState("");

  // Filter & Sort modal state
  const [filterDateBy, setFilterDateBy] = useState<"created" | "delivery">(
    "created"
  );
  const [filterCreatedBy, setFilterCreatedBy] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterTag, setFilterTag] = useState("all");
  const [filterDelayedOnly, setFilterDelayedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<
    "manual" | "delivery" | "created" | "value"
  >("manual");
  const [sortDir, setSortDir] = useState<"desc" | "asc">("desc");

  // Settings modal temp state
  const [newColName, setNewColName] = useState("");
  const [newColGroup, setNewColGroup] = useState<ItemKind>("order");
  const [newColDot, setNewColDot] = useState<string>(COLUMN_COLORS[3].dot);
  const [mergeFirstId, setMergeFirstId] = useState("requested");
  const [mergeSecondId, setMergeSecondId] = useState("confirmed");
  const [mergeName, setMergeName] = useState("");
  const [newFilterLabel, setNewFilterLabel] = useState("");
  const [newFilterQuery, setNewFilterQuery] = useState("");

  const allTags = useMemo(
    () =>
      Array.from(new Set(items.flatMap((i) => i.tags))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [items]
  );

  const allCreators = useMemo(
    () =>
      Array.from(new Set(items.map((i) => i.createdBy))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [items]
  );

  const activeFilterCount =
    (filterCreatedBy !== "all" ? 1 : 0) +
    (filterStatus !== "all" ? 1 : 0) +
    (filterTag !== "all" ? 1 : 0) +
    (filterDelayedOnly ? 1 : 0);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter((item) => {
      const resolvedCol = resolveColumnId(item.column, config.columns);
      if (!config.visibleColumnIds.includes(resolvedCol)) return false;

      if (filterStatus !== "all" && resolvedCol !== filterStatus) return false;
      if (filterCreatedBy !== "all" && item.createdBy !== filterCreatedBy)
        return false;
      if (filterTag !== "all" && !item.tags.includes(filterTag)) return false;
      if (filterDelayedOnly && !item.delayed) return false;

      for (const qfId of activeQuickFilters) {
        const qf = config.quickFilters.find((f) => f.id === qfId);
        if (qf && !matchesQuickFilter(item, qf)) return false;
      }

      if (q) {
        const fields =
          searchBy === "customer"
            ? [item.customerName, item.phone ?? "", item.billTo ?? ""]
            : searchBy === "vin"
              ? [item.vin ?? ""]
              : searchBy === "plate"
                ? [item.registration]
                : [
                    item.reference,
                    item.customerName,
                    item.phone ?? "",
                    item.vehicle,
                    item.registration,
                    item.vin ?? "",
                    item.subStatus ?? "",
                    item.createdBy,
                    item.tags.join(" "),
                  ];
        const hay = fields.join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    if (sortBy === "manual") return list;
    const dir = sortDir === "desc" ? -1 : 1;
    return [...list].sort((a, b) => {
      if (sortBy === "delivery") return (a.dateTimestamp - b.dateTimestamp) * dir;
      if (sortBy === "created")
        return (a.createdTimestamp - b.createdTimestamp) * dir;
      return (a.value - b.value) * dir;
    });
  }, [
    items,
    config,
    activeQuickFilters,
    search,
    searchBy,
    filterStatus,
    filterCreatedBy,
    filterTag,
    filterDelayedOnly,
    sortBy,
    sortDir,
  ]);

  const boardItems = useMemo(
    () =>
      filteredItems.map((item) => ({
        ...item,
        column: resolveColumnId(item.column, config.columns),
      })),
    [filteredItems, config.columns]
  );

  const activeColumns = useMemo(() => {
    const configured = config.columns.filter((c) =>
      config.visibleColumnIds.includes(c.id)
    );
    if (!config.hideEmptyColumns) return configured;
    return configured.filter((col) =>
      boardItems.some((item) => item.column === col.id)
    );
  }, [
    config.columns,
    config.visibleColumnIds,
    config.hideEmptyColumns,
    boardItems,
  ]);

  const swimlanes = useMemo<SwimlaneDef[]>(() => {
    if (config.swimlaneBy === "none") {
      return [{ id: "all", title: "All Items", items: boardItems }];
    }

    if (config.swimlaneBy === "createdBy") {
      const lanes: SwimlaneDef[] = allCreators.map((creator) => ({
        id: creator,
        title: creator,
        items: boardItems.filter((i) => i.createdBy === creator),
      }));
      return config.showEmptySwimlanes
        ? lanes
        : lanes.filter((l) => l.items.length > 0);
    }

    if (config.swimlaneBy === "type") {
      const lanes: SwimlaneDef[] = [
        {
          id: "appointment",
          title: "Appointments",
          items: boardItems.filter((i) => i.kind === "appointment"),
        },
        {
          id: "order",
          title: "Repair Orders",
          items: boardItems.filter((i) => i.kind === "order"),
        },
      ];
      return config.showEmptySwimlanes
        ? lanes
        : lanes.filter((l) => l.items.length > 0);
    }

    if (config.swimlaneBy === "subStatus") {
      const subStatuses = Array.from(
        new Set(boardItems.map((i) => i.subStatus).filter(Boolean) as string[])
      ).sort((a, b) => a.localeCompare(b));
      const lanes: SwimlaneDef[] = subStatuses.map((sub) => ({
        id: sub,
        title: `Sub Status: ${sub}`,
        items: boardItems.filter((i) => i.subStatus === sub),
      }));
      const none = boardItems.filter((i) => !i.subStatus);
      if (none.length > 0 || config.showEmptySwimlanes) {
        lanes.push({ id: "none", title: "No Sub Status", items: none });
      }
      return config.showEmptySwimlanes
        ? lanes
        : lanes.filter((l) => l.items.length > 0);
    }

    const lanes: SwimlaneDef[] = allTags.map((tag) => ({
      id: tag,
      title: tag,
      items: boardItems.filter((i) => i.tags.includes(tag)),
    }));
    const untagged = boardItems.filter((i) => i.tags.length === 0);
    if (untagged.length > 0 || config.showEmptySwimlanes) {
      lanes.push({ id: "untagged", title: "Untagged", items: untagged });
    }
    return config.showEmptySwimlanes
      ? lanes
      : lanes.filter((l) => l.items.length > 0);
  }, [
    config.swimlaneBy,
    config.showEmptySwimlanes,
    boardItems,
    allCreators,
    allTags,
  ]);

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedItemId) ?? null,
    [items, selectedItemId]
  );

  const activeColumn = activeId
    ? boardItems.find((i) => i.id === activeId)?.column
    : undefined;

  const toggleQuickFilter = (id: string) => {
    setActiveQuickFilters((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSwimlaneCollapse = (id: string) => {
    setCollapsedSwimlanes((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const updateItem = (id: string, patch: Partial<WorkItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const moveItemToColumn = (id: string, targetColId: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (!target) return prev;
      const fromColId = resolveColumnId(target.column, config.columns);
      if (config.enforceTransitions && fromColId !== targetColId) {
        const allowed = config.transitions[fromColId] ?? [];
        if (!allowed.includes(targetColId)) {
          const fromName = getColumn(fromColId, config.columns).name;
          const toName = getColumn(targetColId, config.columns).name;
          setWorkflowNotice(
            `Workflow blocked: "${fromName}" cannot move directly to "${toName}".`
          );
          return prev;
        }
      }
      setWorkflowNotice(null);
      const nextOrderNumRef = { current: 1402 + prev.length };
      return prev.map((item) =>
        item.id === id
          ? applyRulesToItem(item, targetColId, config, nextOrderNumRef)
          : item
      );
    });
  };

  const toggleSelectItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const bulkMoveSelected = (targetColId: string) => {
    setItems((prev) => {
      const nextOrderNumRef = { current: 1402 + prev.length };
      return prev.map((item) =>
        selectedIds.includes(item.id)
          ? applyRulesToItem(item, targetColId, config, nextOrderNumRef)
          : item
      );
    });
    setSelectedIds([]);
  };

  const bulkDeleteSelected = () => {
    setItems((prev) => prev.filter((i) => !selectedIds.includes(i.id)));
    setSelectedIds([]);
  };

  const toggleTransition = (fromId: string, toId: string, allowed: boolean) => {
    setConfig((prev) => {
      const current = prev.transitions[fromId] ?? [];
      const next = allowed
        ? Array.from(new Set([...current, toId]))
        : current.filter((id) => id !== toId);
      return {
        ...prev,
        transitions: { ...prev.transitions, [fromId]: next },
      };
    });
  };

  const addWorkflowRule = () => {
    const needsValue =
      newRuleAction === "set_status_tag" ||
      newRuleAction === "set_sub_status" ||
      newRuleAction === "add_tag";
    if (needsValue && !newRuleValue.trim()) return;
    const rule: WorkflowRule = {
      id: `wf-${Date.now()}`,
      enabled: true,
      triggerStageId: newRuleTrigger,
      actionType: newRuleAction,
      actionValue: needsValue ? newRuleValue.trim() : undefined,
    };
    setConfig((prev) => ({
      ...prev,
      workflowRules: [...prev.workflowRules, rule],
    }));
    setNewRuleValue("");
  };

  const toggleWorkflowRule = (id: string, enabled: boolean) => {
    setConfig((prev) => ({
      ...prev,
      workflowRules: prev.workflowRules.map((r) =>
        r.id === id ? { ...r, enabled } : r
      ),
    }));
  };

  const deleteWorkflowRule = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      workflowRules: prev.workflowRules.filter((r) => r.id !== id),
    }));
  };

  const convertToOrder = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              kind: "order",
              column: "open",
              reference: `#${1402 + prev.length}`,
              statusTag: "CREATED",
              alertLabel: undefined,
            }
          : item
      )
    );
  };

  const duplicateItem = (id: string) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.id === id);
      if (idx === -1) return prev;
      const src = prev[idx];
      const copy: WorkItem = {
        ...src,
        id: `${src.id}-copy-${Date.now()}`,
        reference: `${src.reference} (copy)`,
      };
      return [...prev.slice(0, idx + 1), copy, ...prev.slice(idx + 1)];
    });
  };

  const deleteItem = (id: string) => {
    if (selectedItemId === id) setSelectedItemId(null);
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const createInlineItem = (colId: string) => {
    const customerName = inlineCustomer.trim();
    if (!customerName) return;
    const col = getColumn(colId, config.columns);
    const isApt = col.group === "appointment";
    const ref = isApt ? `APT-${103 + items.length}` : `#${1402 + items.length}`;
    const vehicle = inlineVehicle.trim() || "Pending Vehicle";
    const nextItem: WorkItem = {
      id: `item-${Date.now()}`,
      column: colId,
      name: `${ref} ${customerName} — ${vehicle}`,
      kind: isApt ? "appointment" : "order",
      reference: ref,
      statusTag: isApt
        ? "REQUESTED"
        : colId === "payment_due"
          ? "PAYMENT DUE"
          : "CREATED",
      customerName,
      vehicle,
      registration: "PENDING",
      value: 0,
      tags: [],
      createdBy: "Aditya Singh",
      createdAgo: "Just now",
      createdTimestamp: Date.now(),
      dateLabel: "TBD",
      dateTimestamp: Date.now(),
    };
    setItems((prev) => [nextItem, ...prev]);
    setInlineCustomer("");
    setInlineVehicle("");
    setInlineCreateCol(null);
  };

  const sortColumn = (colId: string, by: "value" | "due" | "created") => {
    setItems((prev) => {
      const inCol = prev
        .filter((i) => resolveColumnId(i.column, config.columns) === colId)
        .sort((a, b) => {
          if (by === "value") return b.value - a.value;
          if (by === "due") return a.dateTimestamp - b.dateTimestamp;
          return b.createdTimestamp - a.createdTimestamp;
        });
      const rest = prev.filter(
        (i) => resolveColumnId(i.column, config.columns) !== colId
      );
      return [...rest, ...inCol];
    });
  };

  // Column settings actions
  const toggleColumnVisibility = (colId: string, checked: boolean) => {
    setConfig((prev) => {
      const next = checked
        ? [...prev.visibleColumnIds, colId]
        : prev.visibleColumnIds.filter((id) => id !== colId);
      return {
        ...prev,
        visibleColumnIds: prev.columns
          .filter((c) => next.includes(c.id))
          .map((c) => c.id),
      };
    });
  };

  const updateColumn = (colId: string, patch: Partial<BoardColumn>) => {
    setConfig((prev) => ({
      ...prev,
      columns: prev.columns.map((c) =>
        c.id === colId ? { ...c, ...patch } : c
      ),
    }));
  };

  const moveColumnOrder = (colId: string, dir: -1 | 1) => {
    setConfig((prev) => {
      const idx = prev.columns.findIndex((c) => c.id === colId);
      const target = idx + dir;
      if (idx === -1 || target < 0 || target >= prev.columns.length)
        return prev;
      const next = [...prev.columns];
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      return {
        ...prev,
        columns: next,
        visibleColumnIds: next
          .filter((c) => prev.visibleColumnIds.includes(c.id))
          .map((c) => c.id),
      };
    });
  };

  const addCustomColumn = () => {
    const name = newColName.trim();
    if (!name) return;
    const id = `col_${name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")}_${Date.now().toString().slice(-4)}`;
    const col: BoardColumn = {
      id,
      name,
      group: newColGroup,
      dot: newColDot,
      defaultVisible: true,
    };
    setConfig((prev) => ({
      ...prev,
      columns: [...prev.columns, col],
      visibleColumnIds: [...prev.visibleColumnIds, id],
    }));
    setNewColName("");
  };

  const deleteColumn = (colId: string) => {
    setConfig((prev) => {
      if (prev.columns.length <= 1) return prev;
      const remaining = prev.columns.filter((c) => c.id !== colId);
      const fallback = remaining[0].id;
      setItems((curr) =>
        curr.map((i) => (i.column === colId ? { ...i, column: fallback } : i))
      );
      return {
        ...prev,
        columns: remaining,
        visibleColumnIds: prev.visibleColumnIds.filter((id) => id !== colId),
      };
    });
  };

  const mergeColumns = () => {
    if (!mergeFirstId || !mergeSecondId || mergeFirstId === mergeSecondId)
      return;
    setConfig((prev) => {
      const first = prev.columns.find((c) => c.id === mergeFirstId);
      const second = prev.columns.find((c) => c.id === mergeSecondId);
      if (!first || !second) return prev;
      const combined = [
        ...(first.mergedColumns ?? [first]),
        ...(second.mergedColumns ?? [second]),
      ];
      const merged: BoardColumn = {
        ...first,
        name: mergeName.trim() || `${first.name} + ${second.name}`,
        group: second.group,
        mergedColumns: combined,
      };
      const nextCols = prev.columns
        .filter((c) => c.id !== second.id)
        .map((c) => (c.id === first.id ? merged : c));
      const nextVis = prev.visibleColumnIds.filter((id) => id !== second.id);
      if (!nextVis.includes(first.id)) nextVis.push(first.id);
      return {
        ...prev,
        columns: nextCols,
        visibleColumnIds: nextCols
          .filter((c) => nextVis.includes(c.id))
          .map((c) => c.id),
      };
    });
    setMergeName("");
  };

  const unmergeColumn = (colId: string) => {
    setConfig((prev) => {
      const target = prev.columns.find((c) => c.id === colId);
      if (!target?.mergedColumns?.length) return prev;
      const restored = target.mergedColumns;
      const idx = prev.columns.findIndex((c) => c.id === colId);
      const nextCols = [
        ...prev.columns.slice(0, idx),
        ...restored,
        ...prev.columns.slice(idx + 1),
      ];
      const nextVis = Array.from(
        new Set([...prev.visibleColumnIds, ...restored.map((c) => c.id)])
      );
      return {
        ...prev,
        columns: nextCols,
        visibleColumnIds: nextCols
          .filter((c) => nextVis.includes(c.id))
          .map((c) => c.id),
      };
    });
  };

  const addCustomQuickFilter = () => {
    const label = newFilterLabel.trim();
    const query = newFilterQuery.trim();
    if (!label || !query) return;
    setConfig((prev) => ({
      ...prev,
      quickFilters: [
        ...prev.quickFilters,
        { id: `qf-${Date.now()}`, label, kind: "custom", query },
      ],
    }));
    setNewFilterLabel("");
    setNewFilterQuery("");
  };

  const removeQuickFilter = (id: string) => {
    setActiveQuickFilters((prev) => prev.filter((x) => x !== id));
    setConfig((prev) => ({
      ...prev,
      quickFilters: prev.quickFilters.filter((f) => f.id !== id),
    }));
  };

  // Board insights metrics
  const appointmentCount = filteredItems.filter(
    (i) => i.kind === "appointment"
  ).length;
  const orderCount = filteredItems.filter((i) => i.kind === "order").length;
  const alertCount = filteredItems.filter(
    (i) => i.delayed || i.alertLabel
  ).length;
  const totalValue = filteredItems.reduce((s, i) => s + i.value, 0);
  const columnItemCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of boardItems) {
      counts[item.column] = (counts[item.column] ?? 0) + 1;
    }
    return counts;
  }, [boardItems]);

  const overWipColumns = activeColumns.filter((col) => {
    const count = boardItems.filter((i) => i.column === col.id).length;
    return col.maxWip !== undefined && col.maxWip > 0 && count > col.maxWip;
  }).length;

  const exportCsv = () => {
    const headers = [
      "Reference",
      "Type",
      "Stage",
      "Status",
      "Sub Status",
      "Customer",
      "Phone",
      "Vehicle",
      "Licence Plate",
      "VIN",
      "Amount",
      "Created By",
      "Date",
    ];
    const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const rows = filteredItems.map((i) => [
      i.reference,
      i.kind,
      getColumn(i.column, config.columns).name,
      i.statusTag,
      i.subStatus ?? "",
      i.customerName,
      i.phone ?? "",
      i.vehicle,
      i.registration,
      i.vin ?? "",
      String(i.value),
      i.createdBy,
      i.dateLabel,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((c) => escape(c)).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "service-board.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const renderBoardForItems = (laneItems: WorkItem[], laneKey: string) => (
    <KanbanProvider
      key={laneKey}
      columns={activeColumns}
      data={laneItems}
      onDataChange={(next) =>
        setItems((current) =>
          mergeVisibleItems(current, next, config, (msg) =>
            setWorkflowNotice(msg)
          )
        )
      }
      onDragStart={(event) => setActiveId(String(event.active.id))}
      onDragEnd={() => setActiveId(null)}
      onDragCancel={() => setActiveId(null)}
      className={cn("min-w-max gap-3", COLUMN_SIZE_CLASS[config.columnSize])}
    >
      {(col) => {
        const colItems = laneItems.filter((i) => i.column === col.id);
        const colValue = colItems.reduce((s, i) => s + i.value, 0);
        const overMax =
          config.showWipLimits &&
          col.maxWip !== undefined &&
          col.maxWip > 0 &&
          colItems.length > col.maxWip;
        const underMin =
          config.showWipLimits &&
          col.minWip !== undefined &&
          col.minWip > 0 &&
          colItems.length < col.minWip;

        return (
          <KanbanBoard
            key={col.id}
            id={col.id}
            className={cn(
              "bg-muted/50 divide-y-0 rounded-xl border-0 text-sm shadow-none ring-1 [&>[data-slot=scroll-area]]:min-h-0 [&>[data-slot=scroll-area]]:flex-1",
              overMax
                ? "ring-rose-500/70"
                : underMin
                  ? "ring-amber-500/50"
                  : activeColumn === col.id
                    ? "ring-primary/30"
                    : "ring-transparent"
            )}
          >
            <KanbanHeader className="px-3 pt-3 pb-1 text-sm font-medium">
              <div className="flex items-center gap-1.5">
                <span
                  aria-hidden
                  className={cn("size-2 shrink-0 rounded-full", col.dot)}
                />
                <span className="truncate font-semibold">{col.name}</span>
                <span
                  className={cn(
                    "shrink-0 text-xs tabular-nums",
                    overMax
                      ? "font-semibold text-rose-600"
                      : underMin
                        ? "font-semibold text-amber-600"
                        : "text-muted-foreground"
                  )}
                >
                  {colItems.length}
                  {config.showWipLimits && col.maxWip ? `/${col.maxWip}` : ""}
                </span>

                {config.showColumnTotals && colValue > 0 && (
                  <span className="text-muted-foreground ml-auto shrink-0 text-xs font-normal tabular-nums">
                    {currency.format(colValue)}
                  </span>
                )}

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      className={cn(
                        "text-muted-foreground shrink-0",
                        (!config.showColumnTotals || colValue === 0) &&
                          "ml-auto"
                      )}
                      aria-label={`${col.name} column actions`}
                    >
                      <MoreHorizontalIcon />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-44">
                    <DropdownMenuItem
                      onSelect={() => setInlineCreateCol(col.id)}
                    >
                      <PlusIcon />
                      Add to {col.name}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onSelect={() => sortColumn(col.id, "value")}
                    >
                      Sort by value
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => sortColumn(col.id, "due")}
                    >
                      Sort by delivery date
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => sortColumn(col.id, "created")}
                    >
                      Sort by created date
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </KanbanHeader>

            <KanbanCards<WorkItem> id={col.id} className="gap-2 p-2">
              {(item) => (
                <KanbanCard
                  key={item.id}
                  id={item.id}
                  name={item.name}
                  column={item.column}
                  className={cn(
                    "rounded-xl shadow-none transition-colors hover:bg-accent/30",
                    CARD_DENSITY_CLASS[config.cardDensity],
                    getCardAccentClass(
                      config.cardColorBy,
                      config.cardAccentPosition,
                      col
                    )
                  )}
                >
                  <div
                    className="flex flex-col gap-2"
                    onClick={() => setSelectedItemId(item.id)}
                  >
                    {/* Top row: Reference + Status + Value + Menu */}
                    {(config.fields.reference || config.fields.value) && (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          {config.fields.reference ? (
                            <div className="flex min-w-0 items-center gap-1.5">
                              {selectMode && (
                                <span
                                  {...dndGuard}
                                  onClick={stop}
                                  className="inline-flex cursor-pointer items-center"
                                >
                                  <Checkbox
                                    checked={selectedIds.includes(item.id)}
                                    onCheckedChange={() =>
                                      toggleSelectItem(item.id)
                                    }
                                    className="cursor-pointer"
                                    aria-label={`Select ${item.reference}`}
                                  />
                                </span>
                              )}
                              {item.kind === "appointment" ? (
                                <CalendarIcon className="size-3.5 shrink-0 text-teal-600" />
                              ) : (
                                <WrenchIcon className="size-3.5 shrink-0 text-blue-600" />
                              )}
                              <span className="shrink-0 text-xs font-semibold tabular-nums">
                                {item.reference}
                              </span>
                              <Badge
                                variant={
                                  item.statusTag === "PAYMENT DUE"
                                    ? "destructive"
                                    : item.kind === "order"
                                      ? "default"
                                      : "secondary"
                                }
                                className="h-4 shrink-0 whitespace-nowrap rounded px-1.5 text-[9px] font-semibold uppercase"
                              >
                                {item.statusTag}
                              </Badge>
                            </div>
                          ) : (
                            <span />
                          )}

                          <div className="flex shrink-0 items-center gap-1.5">
                            {config.fields.value &&
                              item.value > 0 &&
                              !item.originalValue &&
                              !item.discountLabel && (
                                <span className="text-xs font-semibold tabular-nums">
                                  {currency.format(item.value)}
                                </span>
                              )}

                            <DropdownMenu>
                              <DropdownMenuTrigger asChild {...dndGuard}>
                                <Button
                                  variant="ghost"
                                  size="icon-xs"
                                  className="text-muted-foreground -my-1 -mr-1 shrink-0"
                                  aria-label={`Actions for ${item.reference}`}
                                  onClick={stop}
                                >
                                  <MoreHorizontalIcon />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent
                                align="end"
                                className="w-48"
                                {...dndGuard}
                              >
                                <DropdownMenuItem
                                  onSelect={() => setSelectedItemId(item.id)}
                                >
                                  Edit details
                                </DropdownMenuItem>
                                {item.kind === "appointment" && (
                                  <DropdownMenuItem
                                    onSelect={() => convertToOrder(item.id)}
                                  >
                                    Convert to Repair Order
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuSub>
                                  <DropdownMenuSubTrigger>
                                    <MoveRightIcon />
                                    Move to
                                  </DropdownMenuSubTrigger>
                                  <DropdownMenuSubContent {...dndGuard}>
                                    <DropdownMenuRadioGroup
                                      value={col.id}
                                      onValueChange={(target) =>
                                        moveItemToColumn(item.id, target)
                                      }
                                    >
                                      {activeColumns.map((c) => (
                                        <DropdownMenuRadioItem
                                          key={c.id}
                                          value={c.id}
                                        >
                                          {c.name}
                                        </DropdownMenuRadioItem>
                                      ))}
                                    </DropdownMenuRadioGroup>
                                  </DropdownMenuSubContent>
                                </DropdownMenuSub>
                                <DropdownMenuItem
                                  onSelect={() => duplicateItem(item.id)}
                                >
                                  <CopyIcon />
                                  Duplicate
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  variant="destructive"
                                  onSelect={() => deleteItem(item.id)}
                                >
                                  <Trash2Icon />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>

                        {config.fields.value &&
                          (item.originalValue || item.discountLabel) && (
                            <div className="flex flex-wrap items-baseline gap-1.5 text-xs font-semibold tabular-nums">
                              <span>{currency.format(item.value)}</span>
                              {item.originalValue && (
                                <span className="text-muted-foreground text-[10px] font-normal line-through">
                                  {currency.format(item.originalValue)}
                                </span>
                              )}
                              {item.discountLabel && (
                                <span className="text-emerald-600 text-[10px] font-normal dark:text-emerald-400">
                                  ({item.discountLabel})
                                </span>
                              )}
                            </div>
                          )}
                      </div>
                    )}

                    {/* Customer, Vehicle, Reg */}
                    {config.fields.vehicle && (
                      <div className="space-y-0.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-medium">
                            {item.customerName}
                          </span>
                          <span className="text-muted-foreground flex shrink-0 items-center gap-1 font-mono text-[10px]">
                            <CarIcon className="size-3" />
                            {item.registration}
                          </span>
                        </div>
                        <p className="text-muted-foreground line-clamp-1 text-[11px]">
                          {item.vehicle}
                        </p>
                      </div>
                    )}

                    {/* Phone & Bill to */}
                    {config.fields.phone && (item.phone || item.billTo) && (
                      <div className="text-muted-foreground flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px]">
                        {item.phone && (
                          <span className="flex items-center gap-1 tabular-nums">
                            <PhoneIcon className="size-3" />
                            {item.phone}
                          </span>
                        )}
                        {item.billTo && <span>Bill to: {item.billTo}</span>}
                      </div>
                    )}

                    {/* Delay / No-Show badge & Order Sub Status */}
                    {((config.fields.alert && item.alertLabel) ||
                      (config.fields.subStatus && item.subStatus)) && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {config.fields.alert && item.alertLabel && (
                          <Badge
                            variant={
                              item.alertTone === "destructive"
                                ? "destructive"
                                : "outline"
                            }
                            className={cn(
                              "h-5 text-[10px] font-normal",
                              item.alertTone === "warning" &&
                                "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                            )}
                          >
                            {item.alertLabel}
                          </Badge>
                        )}
                        {config.fields.subStatus && item.subStatus && (
                          <span className="text-muted-foreground flex items-center gap-1 text-[10px]">
                            Sub Status:
                            <Badge
                              variant="outline"
                              className="h-4 px-1.5 text-[10px] font-medium"
                            >
                              {item.subStatus}
                            </Badge>
                          </span>
                        )}
                      </div>
                    )}

                    {/* Tags, Credit, Counter sale */}
                    {config.fields.tags &&
                      (item.tags.length > 0 ||
                        item.isCredit ||
                        item.isCounterSale) && (
                        <div className="flex flex-wrap gap-1">
                          {item.isCredit && (
                            <Badge
                              variant="outline"
                              className="h-4 border-amber-500/40 bg-amber-500/10 px-1.5 text-[10px] text-amber-700 dark:text-amber-400"
                            >
                              Credit
                            </Badge>
                          )}
                          {item.isCounterSale && (
                            <Badge
                              variant="outline"
                              className="h-4 border-sky-500/40 bg-sky-500/10 px-1.5 text-[10px] text-sky-700 dark:text-sky-400"
                            >
                              Counter sale
                            </Badge>
                          )}
                          {item.tags.map((tag) => (
                            <Badge
                              key={tag}
                              variant="secondary"
                              className="h-4 px-1.5 text-[10px] font-normal"
                            >
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}

                    {/* Documents (Repair Order, Invoice AD-783, Warranty AD-781) */}
                    {config.fields.documents &&
                      item.documents &&
                      item.documents.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {item.documents.map((doc) => (
                            <Badge
                              key={`${doc.label}-${doc.ref ?? ""}`}
                              variant="outline"
                              className="h-4 gap-1 px-1.5 text-[10px] font-normal"
                            >
                              <FileTextIcon className="size-2.5 text-rose-500" />
                              {doc.label}
                              {doc.ref ? ` ${doc.ref}` : ""}
                            </Badge>
                          ))}
                        </div>
                      )}

                    {/* Created by & Delivery / Slot Date */}
                    {(config.fields.createdBy ||
                      config.fields.deliveryDate) && (
                      <div className="text-muted-foreground space-y-0.5 border-t pt-1.5 text-[10px]">
                        {config.fields.createdBy && (
                          <p className="truncate">
                            Created By: {item.createdBy} · {item.createdAgo}
                          </p>
                        )}
                        {config.fields.deliveryDate && (
                          <p className="truncate tabular-nums">
                            {item.kind === "order"
                              ? item.statusTag === "PAYMENT DUE"
                                ? "Completion Date: "
                                : "Est. Delivery: "
                              : "Slot: "}
                            {item.dateLabel}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </KanbanCard>
              )}
            </KanbanCards>

            {/* Inline "+ Create" at bottom of column */}
            <div className="p-2 pt-0">
              {inlineCreateCol === col.id ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    createInlineItem(col.id);
                  }}
                  className="bg-background space-y-2 rounded-lg border p-2"
                >
                  <Input
                    autoFocus
                    value={inlineCustomer}
                    onChange={(e) => setInlineCustomer(e.target.value)}
                    placeholder="Customer name..."
                    className="h-7 text-xs"
                  />
                  <Input
                    value={inlineVehicle}
                    onChange={(e) => setInlineVehicle(e.target.value)}
                    placeholder="Vehicle (optional)"
                    className="h-7 text-xs"
                  />
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      type="button"
                      size="xs"
                      variant="ghost"
                      onClick={() => {
                        setInlineCreateCol(null);
                        setInlineCustomer("");
                        setInlineVehicle("");
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      size="xs"
                      disabled={!inlineCustomer.trim()}
                    >
                      Add
                    </Button>
                  </div>
                </form>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground w-full justify-start text-xs"
                  onClick={() => setInlineCreateCol(col.id)}
                >
                  <PlusIcon className="size-3.5" />
                  {col.group === "appointment"
                    ? "Book appointment"
                    : "Add repair order"}
                </Button>
              )}
            </div>
          </KanbanBoard>
        );
      }}
    </KanbanProvider>
  );

  return (
    <div className="bg-background flex h-svh w-full flex-col overflow-hidden">
      {/* Top Header */}
      <header className="flex shrink-0 flex-col gap-3 border-b px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-base font-semibold">Board</h1>
            <span className="text-muted-foreground text-xs tabular-nums">
              {appointmentCount} appointments · {orderCount} orders ·{" "}
              {currency.format(totalValue)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Insights Popover */}
            <Popover>
              <PopoverTrigger asChild>
                <Button size="sm" variant="outline">
                  <BarChart3Icon />
                  <span className="hidden sm:inline">Insights</span>
                  {(alertCount > 0 || overWipColumns > 0) && (
                    <Badge variant="destructive" className="h-4 px-1 text-[10px]">
                      {alertCount + overWipColumns}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-72 space-y-3">
                <p className="text-sm font-semibold">Pipeline Insights</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-md border p-2">
                    <p className="text-muted-foreground">Appointments</p>
                    <p className="text-base font-semibold tabular-nums">
                      {appointmentCount}
                    </p>
                  </div>
                  <div className="rounded-md border p-2">
                    <p className="text-muted-foreground">Repair Orders</p>
                    <p className="text-base font-semibold tabular-nums">
                      {orderCount}
                    </p>
                  </div>
                  <div className="rounded-md border p-2">
                    <p className="text-muted-foreground">Delayed / No Show</p>
                    <p className="text-base font-semibold text-rose-600 tabular-nums">
                      {alertCount}
                    </p>
                  </div>
                  <div className="rounded-md border p-2">
                    <p className="text-muted-foreground">Over WIP Limit</p>
                    <p className="text-base font-semibold text-amber-600 tabular-nums">
                      {overWipColumns} cols
                    </p>
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            <ToggleGroup
              type="single"
              variant="outline"
              size="sm"
              spacing={0}
              value={view}
              onValueChange={(v) => v && setView(v as "board" | "list")}
            >
              <ToggleGroupItem value="board" aria-label="Board view">
                <KanbanIcon />
              </ToggleGroupItem>
              <ToggleGroupItem value="list" aria-label="List view">
                <ListIcon />
              </ToggleGroupItem>
            </ToggleGroup>

            <Button
              size="sm"
              variant={selectMode ? "secondary" : "outline"}
              onClick={() => {
                setSelectMode((v) => !v);
                setSelectedIds([]);
              }}
              title="Toggle bulk selection"
            >
              <CheckSquareIcon />
              <span className="hidden sm:inline">Select</span>
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSettingsTab("workflow");
                setSettingsOpen(true);
              }}
              title="Open Workflow Builder"
            >
              <GitBranchIcon />
              <span className="hidden sm:inline">Workflow</span>
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={exportCsv}
              title="Export filtered items to CSV"
            >
              <DownloadIcon />
              <span className="hidden sm:inline">Export</span>
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSettingsTab("columns");
                setSettingsOpen(true);
              }}
            >
              <Settings2Icon />
              <span className="hidden sm:inline">Board settings</span>
            </Button>
          </div>
        </div>

        {/* Filter, Quick Filters, Sort & Row Grouping Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <InputGroup className="w-full sm:w-88">
            <InputGroupAddon align="inline-start">
              <SearchIcon className="size-3.5" />
            </InputGroupAddon>
            <InputGroupInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                searchBy === "customer"
                  ? "Enter Customer Name / Mobile..."
                  : searchBy === "vin"
                    ? "Enter VIN..."
                    : searchBy === "plate"
                      ? "Enter Licence Plate..."
                      : "Search all fields..."
              }
              className="text-xs"
            />
            <InputGroupAddon align="inline-end" className="pr-1">
              <Select
                value={searchBy}
                onValueChange={(v: string | null) =>
                  v && setSearchBy(v as SearchBy)
                }
              >
                <SelectTrigger
                  size="sm"
                  className="h-6 border-0 bg-transparent px-2 text-xs shadow-none focus-visible:ring-0"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="end">
                  <SelectItem value="customer">By Customer</SelectItem>
                  <SelectItem value="vin">By VIN</SelectItem>
                  <SelectItem value="plate">By Licence Plate</SelectItem>
                  <SelectItem value="all">All Fields</SelectItem>
                </SelectContent>
              </Select>
            </InputGroupAddon>
          </InputGroup>

          {/* Quick Filters */}
          <div className="flex flex-wrap items-center gap-1.5">
            {config.quickFilters.map((qf) => {
              const active = activeQuickFilters.includes(qf.id);
              return (
                <Button
                  key={qf.id}
                  size="xs"
                  variant={active ? "default" : "outline"}
                  onClick={() => toggleQuickFilter(qf.id)}
                  className="h-7 text-xs"
                >
                  {qf.label}
                </Button>
              );
            })}
            {(activeQuickFilters.length > 0 ||
              activeFilterCount > 0 ||
              search.trim() !== "") && (
              <Button
                size="xs"
                variant="ghost"
                onClick={() => {
                  setActiveQuickFilters([]);
                  setFilterCreatedBy("all");
                  setFilterStatus("all");
                  setFilterTag("all");
                  setFilterDelayedOnly(false);
                  setSearch("");
                }}
                className="h-7 text-xs"
              >
                <XIcon className="size-3" />
                Clear
              </Button>
            )}
          </div>

          {/* Filter, Sort & Swimlane */}
          <div className="ml-auto flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setFilterOpen(true)}
            >
              <ListFilterIcon />
              <span className="hidden sm:inline">Filter</span>
              {activeFilterCount > 0 && (
                <Badge variant="secondary" className="h-4 min-w-4 px-1">
                  {activeFilterCount}
                </Badge>
              )}
            </Button>

            <Button
              size="sm"
              variant={sortBy !== "manual" ? "secondary" : "outline"}
              onClick={() => setSortOpen(true)}
            >
              <ArrowUpDownIcon />
              <span className="hidden sm:inline">Sort By</span>
            </Button>

            <span className="text-muted-foreground hidden items-center gap-1 text-xs sm:flex">
              <LayersIcon className="size-3.5" />
              Group by
            </span>
            <Select
              value={config.swimlaneBy}
              onValueChange={(v: string | null) =>
                v && setConfig((c) => ({ ...c, swimlaneBy: v as SwimlaneBy }))
              }
            >
              <SelectTrigger size="sm" className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                <SelectItem value="createdBy">Created By</SelectItem>
                <SelectItem value="type">Type</SelectItem>
                <SelectItem value="subStatus">Sub Status</SelectItem>
                <SelectItem value="tag">Tag</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Workflow Notice Banner */}
        {workflowNotice && (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-800 dark:text-amber-300">
            <span className="flex items-center gap-1.5 font-medium">
              <AlertTriangleIcon className="size-3.5 shrink-0" />
              {workflowNotice}
            </span>
            <Button
              size="icon-xs"
              variant="ghost"
              onClick={() => setWorkflowNotice(null)}
            >
              <XIcon className="size-3" />
            </Button>
          </div>
        )}

        {/* Bulk Action Bar */}
        {selectMode && (
          <div className="bg-muted/40 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-1.5 text-xs">
            <span className="font-medium">
              {selectedIds.length} item{selectedIds.length === 1 ? "" : "s"}{" "}
              selected
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Select
                disabled={selectedIds.length === 0}
                onValueChange={(v: string | null) => v && bulkMoveSelected(v)}
              >
                <SelectTrigger size="sm" className="h-7 w-40 text-xs">
                  <SelectValue placeholder="Move selected to..." />
                </SelectTrigger>
                <SelectContent>
                  {activeColumns.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                size="xs"
                variant="destructive"
                disabled={selectedIds.length === 0}
                onClick={bulkDeleteSelected}
              >
                Delete
              </Button>
              <Button
                size="xs"
                variant="ghost"
                onClick={() => {
                  setSelectMode(false);
                  setSelectedIds([]);
                }}
              >
                Done
              </Button>
            </div>
          </div>
        )}
      </header>

      {/* Main Board / List */}
      {view === "board" ? (
        <div className="min-h-0 flex-1 overflow-auto p-4 sm:p-6">
          {config.swimlaneBy === "none" ? (
            renderBoardForItems(boardItems, "flat")
          ) : (
            <div className="space-y-6">
              {swimlanes.map((lane) => {
                const collapsed = collapsedSwimlanes.includes(lane.id);
                return (
                  <div key={lane.id} className="space-y-2">
                    <button
                      type="button"
                      onClick={() => toggleSwimlaneCollapse(lane.id)}
                      className="flex w-full items-center gap-2 rounded-lg bg-muted/40 px-3 py-2 text-left text-sm font-semibold hover:bg-muted/70"
                    >
                      {collapsed ? (
                        <ChevronRightIcon className="size-4" />
                      ) : (
                        <ChevronDownIcon className="size-4" />
                      )}
                      <span>{lane.title}</span>
                      <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                        {lane.items.length}
                      </Badge>
                    </button>
                    {!collapsed && renderBoardForItems(lane.items, lane.id)}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-auto p-4 sm:p-6">
          <div className="rounded-xl border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Ref</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Vehicle &amp; Reg</TableHead>
                  <TableHead>Stage</TableHead>
                  <TableHead>Created By</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="pr-4 text-right">Value</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.map((item) => {
                  const col = getColumn(item.column, config.columns);
                  return (
                    <TableRow
                      key={item.id}
                      className="cursor-pointer"
                      onClick={() => setSelectedItemId(item.id)}
                    >
                      <TableCell className="pl-4 font-medium tabular-nums">
                        <div className="flex items-center gap-1.5">
                          {item.kind === "appointment" ? (
                            <CalendarIcon className="size-3.5 text-teal-600" />
                          ) : (
                            <WrenchIcon className="size-3.5 text-blue-600" />
                          )}
                          {item.reference}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{item.customerName}</div>
                        {item.phone && (
                          <div className="text-muted-foreground text-xs">
                            {item.phone}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{item.vehicle}</div>
                        <div className="text-muted-foreground font-mono text-xs">
                          {item.registration}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="flex items-center gap-1.5 text-sm">
                          <span
                            aria-hidden
                            className={cn("size-2 rounded-full", col.dot)}
                          />
                          {col.name}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs">
                        <div>{item.createdBy}</div>
                        <div className="text-muted-foreground">
                          {item.createdAgo}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-xs">
                        {item.dateLabel}
                      </TableCell>
                      <TableCell className="pr-4 text-right tabular-nums">
                        {item.value > 0 || item.originalValue
                          ? currency.format(item.value)
                          : "—"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Detail Side Sheet (domain fields only) */}
      <Sheet
        open={selectedItem !== null}
        onOpenChange={(open) => !open && setSelectedItemId(null)}
      >
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          {selectedItem && (
            <>
              <SheetHeader>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold">
                    {selectedItem.reference}
                  </span>
                  <Badge variant="secondary" className="h-5 text-[10px]">
                    {selectedItem.statusTag}
                  </Badge>
                </div>
                <SheetTitle className="text-base">
                  {selectedItem.customerName} — {selectedItem.vehicle}
                </SheetTitle>
                <SheetDescription>
                  Reg: {selectedItem.registration} · Created By{" "}
                  {selectedItem.createdBy} ({selectedItem.createdAgo})
                </SheetDescription>
              </SheetHeader>

              <div className="space-y-4 px-4 pb-6">
                <FieldGroup>
                  <div className="grid grid-cols-2 gap-3">
                    <Field>
                      <FieldLabel>Stage</FieldLabel>
                      <Select
                        value={resolveColumnId(
                          selectedItem.column,
                          config.columns
                        )}
                        onValueChange={(v: string | null) =>
                          v && moveItemToColumn(selectedItem.id, v)
                        }
                      >
                        <SelectTrigger size="sm" className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {config.columns.map((c) => (
                            <SelectItem key={c.id} value={c.id}>
                              {c.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>

                    <Field>
                      <FieldLabel>Amount ($)</FieldLabel>
                      <Input
                        type="number"
                        step="0.01"
                        min={0}
                        value={selectedItem.value}
                        onChange={(e) =>
                          updateItem(selectedItem.id, {
                            value: Math.max(0, Number(e.target.value)),
                          })
                        }
                        className="h-8 text-xs"
                      />
                    </Field>

                    <Field>
                      <FieldLabel>Customer Name</FieldLabel>
                      <Input
                        value={selectedItem.customerName}
                        onChange={(e) =>
                          updateItem(selectedItem.id, {
                            customerName: e.target.value,
                          })
                        }
                        className="h-8 text-xs"
                      />
                    </Field>

                    <Field>
                      <FieldLabel>Mobile Number</FieldLabel>
                      <Input
                        value={selectedItem.phone ?? ""}
                        onChange={(e) =>
                          updateItem(selectedItem.id, { phone: e.target.value })
                        }
                        className="h-8 text-xs"
                      />
                    </Field>

                    <Field>
                      <FieldLabel>Vehicle</FieldLabel>
                      <Input
                        value={selectedItem.vehicle}
                        onChange={(e) =>
                          updateItem(selectedItem.id, {
                            vehicle: e.target.value,
                          })
                        }
                        className="h-8 text-xs"
                      />
                    </Field>

                    <Field>
                      <FieldLabel>Registration</FieldLabel>
                      <Input
                        value={selectedItem.registration}
                        onChange={(e) =>
                          updateItem(selectedItem.id, {
                            registration: e.target.value.toUpperCase(),
                          })
                        }
                        className="h-8 text-xs"
                      />
                    </Field>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Field>
                      <FieldLabel>Bill To</FieldLabel>
                      <Input
                        value={selectedItem.billTo ?? ""}
                        placeholder="Same as customer"
                        onChange={(e) =>
                          updateItem(selectedItem.id, {
                            billTo: e.target.value || undefined,
                          })
                        }
                        className="h-8 text-xs"
                      />
                    </Field>
                    <Field>
                      <FieldLabel>Order Sub Status</FieldLabel>
                      <Input
                        value={selectedItem.subStatus ?? ""}
                        placeholder="e.g. CREATE, xyz"
                        onChange={(e) =>
                          updateItem(selectedItem.id, {
                            subStatus: e.target.value || undefined,
                          })
                        }
                        className="h-8 text-xs"
                      />
                    </Field>
                  </div>

                  <Field>
                    <FieldLabel>VIN</FieldLabel>
                    <Input
                      value={selectedItem.vin ?? ""}
                      placeholder="Vehicle Identification Number"
                      onChange={(e) =>
                        updateItem(selectedItem.id, {
                          vin: e.target.value.toUpperCase() || undefined,
                        })
                      }
                      className="h-8 font-mono text-xs"
                    />
                  </Field>

                  <Field>
                    <FieldLabel>
                      {selectedItem.kind === "appointment"
                        ? "Appointment Slot"
                        : "Estimated Delivery / Completion Date"}
                    </FieldLabel>
                    <Input
                      value={selectedItem.dateLabel}
                      onChange={(e) =>
                        updateItem(selectedItem.id, {
                          dateLabel: e.target.value,
                        })
                      }
                      className="h-8 text-xs"
                    />
                  </Field>

                  <div className="flex items-center justify-between rounded-lg border p-2.5">
                    <span className="text-xs font-medium">
                      Mark as Delayed Order
                    </span>
                    <Switch
                      checked={Boolean(selectedItem.delayed)}
                      onCheckedChange={(checked) =>
                        updateItem(selectedItem.id, {
                          delayed: checked,
                          alertLabel: checked
                            ? selectedItem.alertLabel || "Delivery delayed"
                            : undefined,
                          alertTone: checked ? "destructive" : undefined,
                        })
                      }
                    />
                  </div>
                </FieldGroup>

                {selectedItem.kind === "appointment" && (
                  <Button
                    className="w-full"
                    size="sm"
                    onClick={() => convertToOrder(selectedItem.id)}
                  >
                    Convert Appointment to Repair Order
                  </Button>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Board Settings Dialog (5 Tabs) */}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent
          className={cn(
            "max-h-[calc(100svh-2rem)] overflow-y-auto",
            settingsTab === "workflow" ? "sm:max-w-6xl" : "sm:max-w-4xl"
          )}
          initialFocus={false}
        >
          <DialogHeader>
            <DialogTitle>Board Settings</DialogTitle>
            <DialogDescription>
              Customize stages, WIP limits, merge/unmerge columns, row grouping,
              quick filters, card layout, and workflow rules.
            </DialogDescription>
          </DialogHeader>

          <Tabs
            value={settingsTab}
            onValueChange={setSettingsTab}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="columns">Columns</TabsTrigger>
              <TabsTrigger value="swimlanes">Row Grouping</TabsTrigger>
              <TabsTrigger value="filters">Quick Filters</TabsTrigger>
              <TabsTrigger value="cards">Card Layout</TabsTrigger>
              <TabsTrigger value="workflow">Workflow</TabsTrigger>
            </TabsList>

            {/* 1. Columns */}
            <TabsContent value="columns" className="space-y-4 pt-3">
              <div className="max-h-72 space-y-1.5 overflow-y-auto rounded-lg border p-2.5">
                {config.columns.map((col, idx) => (
                  <div
                    key={col.id}
                    className="flex flex-wrap items-center gap-2 rounded-md border bg-muted/20 px-2.5 py-1.5"
                  >
                    <Checkbox
                      checked={config.visibleColumnIds.includes(col.id)}
                      onCheckedChange={(checked) =>
                        toggleColumnVisibility(col.id, checked === true)
                      }
                    />
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon-xs">
                          <span
                            className={cn("size-3 rounded-full", col.dot)}
                          />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-36">
                        {COLUMN_COLORS.map((c) => (
                          <DropdownMenuItem
                            key={c.dot}
                            onSelect={() => updateColumn(col.id, { dot: c.dot })}
                          >
                            <span
                              className={cn("size-2.5 rounded-full", c.dot)}
                            />
                            {c.label}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>

                    <Input
                      value={col.name}
                      onChange={(e) =>
                        updateColumn(col.id, { name: e.target.value })
                      }
                      className="h-7 min-w-28 flex-1 text-xs"
                    />

                    <div className="flex items-center gap-1 text-[10px]">
                      <span className="text-muted-foreground">Min</span>
                      <Input
                        type="number"
                        min={0}
                        value={col.minWip ?? ""}
                        onChange={(e) =>
                          updateColumn(col.id, {
                            minWip: e.target.value
                              ? Number(e.target.value)
                              : undefined,
                          })
                        }
                        placeholder="—"
                        className="h-7 w-12 px-1.5 text-center text-xs"
                      />
                      <span className="text-muted-foreground">Max</span>
                      <Input
                        type="number"
                        min={0}
                        value={col.maxWip ?? ""}
                        onChange={(e) =>
                          updateColumn(col.id, {
                            maxWip: e.target.value
                              ? Number(e.target.value)
                              : undefined,
                          })
                        }
                        placeholder="—"
                        className="h-7 w-12 px-1.5 text-center text-xs"
                      />
                    </div>

                    {col.mergedColumns && col.mergedColumns.length > 1 && (
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        onClick={() => unmergeColumn(col.id)}
                        title="Unmerge columns"
                      >
                        <SplitIcon className="size-3" />
                      </Button>
                    )}

                    <div className="flex items-center gap-0.5">
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        disabled={idx === 0}
                        onClick={() => moveColumnOrder(col.id, -1)}
                      >
                        <ArrowUpIcon className="size-3" />
                      </Button>
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        disabled={idx === config.columns.length - 1}
                        onClick={() => moveColumnOrder(col.id, 1)}
                      >
                        <ArrowDownIcon className="size-3" />
                      </Button>
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        disabled={config.columns.length <= 1}
                        onClick={() => deleteColumn(col.id)}
                      >
                        <Trash2Icon className="text-muted-foreground size-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add column */}
              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed p-2.5">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon-sm">
                      <span
                        className={cn("size-3 rounded-full", newColDot)}
                      />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-36">
                    {COLUMN_COLORS.map((c) => (
                      <DropdownMenuItem
                        key={c.dot}
                        onSelect={() => setNewColDot(c.dot)}
                      >
                        <span
                          className={cn("size-2.5 rounded-full", c.dot)}
                        />
                        {c.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
                <Input
                  value={newColName}
                  onChange={(e) => setNewColName(e.target.value)}
                  placeholder="New column name..."
                  className="h-8 min-w-36 flex-1 text-xs"
                />
                <Select
                  value={newColGroup}
                  onValueChange={(v: string | null) =>
                    v && setNewColGroup(v as ItemKind)
                  }
                >
                  <SelectTrigger size="sm" className="w-28">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="appointment">Appointment</SelectItem>
                    <SelectItem value="order">Order</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!newColName.trim()}
                  onClick={addCustomColumn}
                >
                  <PlusIcon className="size-3.5" />
                  Add
                </Button>
              </div>

              {/* Merge two columns */}
              <div className="flex flex-wrap items-center gap-2 rounded-lg border p-2.5">
                <span className="text-xs font-medium">Merge columns:</span>
                <Select
                  value={mergeFirstId}
                  onValueChange={(v: string | null) => v && setMergeFirstId(v)}
                >
                  <SelectTrigger size="sm" className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {config.columns.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className="text-muted-foreground text-xs">+</span>
                <Select
                  value={mergeSecondId}
                  onValueChange={(v: string | null) => v && setMergeSecondId(v)}
                >
                  <SelectTrigger size="sm" className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {config.columns.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  value={mergeName}
                  onChange={(e) => setMergeName(e.target.value)}
                  placeholder="Merged name (optional)"
                  className="h-8 min-w-32 flex-1 text-xs"
                />
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={
                    !mergeFirstId ||
                    !mergeSecondId ||
                    mergeFirstId === mergeSecondId
                  }
                  onClick={mergeColumns}
                >
                  <MergeIcon className="size-3.5" />
                  Merge
                </Button>
              </div>
            </TabsContent>

            {/* 2. Row Grouping */}
            <TabsContent value="swimlanes" className="space-y-3 pt-3">
              <div className="space-y-2 rounded-lg border p-3">
                <p className="text-sm font-medium">Group rows by</p>
                <Select
                  value={config.swimlaneBy}
                  onValueChange={(v: string | null) =>
                    v && setConfig((c) => ({ ...c, swimlaneBy: v as SwimlaneBy }))
                  }
                >
                  <SelectTrigger size="sm" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None (Flat board)</SelectItem>
                    <SelectItem value="createdBy">Created By</SelectItem>
                    <SelectItem value="type">
                      Type (Appointments / Orders)
                    </SelectItem>
                    <SelectItem value="subStatus">Order Sub Status</SelectItem>
                    <SelectItem value="tag">Tag</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <p className="text-sm font-medium">Show empty groups</p>
                  <p className="text-muted-foreground text-xs">
                    Display group headers even when they have 0 matching items.
                  </p>
                </div>
                <Switch
                  checked={config.showEmptySwimlanes}
                  onCheckedChange={(checked) =>
                    setConfig((c) => ({ ...c, showEmptySwimlanes: checked }))
                  }
                />
              </div>
            </TabsContent>

            {/* 3. Quick Filters */}
            <TabsContent value="filters" className="space-y-3 pt-3">
              <div className="space-y-1.5 rounded-lg border p-2.5">
                {config.quickFilters.map((qf) => (
                  <div
                    key={qf.id}
                    className="flex items-center justify-between rounded-md border bg-muted/20 px-3 py-1.5 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{qf.label}</span>
                      <Badge variant="outline" className="text-[10px]">
                        {qf.kind === "builtin"
                          ? "Built-in"
                          : `Matches "${qf.query}"`}
                      </Badge>
                    </div>
                    {qf.kind === "custom" && (
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        onClick={() => removeQuickFilter(qf.id)}
                      >
                        <Trash2Icon className="size-3" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed p-2.5">
                <Input
                  value={newFilterLabel}
                  onChange={(e) => setNewFilterLabel(e.target.value)}
                  placeholder="Filter label (e.g. Audi)"
                  className="h-8 min-w-32 flex-1 text-xs"
                />
                <Input
                  value={newFilterQuery}
                  onChange={(e) => setNewFilterQuery(e.target.value)}
                  placeholder="Keyword / tag to match"
                  className="h-8 min-w-36 flex-1 text-xs"
                />
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!newFilterLabel.trim() || !newFilterQuery.trim()}
                  onClick={addCustomQuickFilter}
                >
                  <PlusIcon className="size-3.5" />
                  Add filter
                </Button>
              </div>
            </TabsContent>

            {/* 4. Card Layout */}
            <TabsContent value="cards" className="space-y-4 pt-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-2 rounded-lg border p-3">
                  <p className="text-sm font-medium">Card color coding</p>
                  <Select
                    value={config.cardColorBy}
                    onValueChange={(v: string | null) =>
                      v &&
                      setConfig((c) => ({
                        ...c,
                        cardColorBy: v as CardColorBy,
                      }))
                    }
                  >
                    <SelectTrigger size="sm" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="column">Column color</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 rounded-lg border p-3">
                  <p className="text-sm font-medium">Accent position</p>
                  <ToggleGroup
                    type="single"
                    variant="outline"
                    size="sm"
                    spacing={0}
                    className="w-full"
                    value={config.cardAccentPosition}
                    onValueChange={(v) =>
                      v &&
                      setConfig((c) => ({
                        ...c,
                        cardAccentPosition: v as CardAccentPosition,
                      }))
                    }
                  >
                    <ToggleGroupItem value="left" className="flex-1">
                      Left
                    </ToggleGroupItem>
                    <ToggleGroupItem value="top" className="flex-1">
                      Top
                    </ToggleGroupItem>
                  </ToggleGroup>
                </div>
                <div className="space-y-2 rounded-lg border p-3">
                  <p className="text-sm font-medium">Card density</p>
                  <ToggleGroup
                    type="single"
                    variant="outline"
                    size="sm"
                    spacing={0}
                    className="w-full"
                    value={config.cardDensity}
                    onValueChange={(v) =>
                      v &&
                      setConfig((c) => ({
                        ...c,
                        cardDensity: v as CardDensity,
                      }))
                    }
                  >
                    <ToggleGroupItem value="compact" className="flex-1">
                      Compact
                    </ToggleGroupItem>
                    <ToggleGroupItem value="standard" className="flex-1">
                      Standard
                    </ToggleGroupItem>
                    <ToggleGroupItem value="detailed" className="flex-1">
                      Detailed
                    </ToggleGroupItem>
                  </ToggleGroup>
                </div>
              </div>
              <div className="grid gap-2 rounded-lg border p-3 sm:grid-cols-3">
                {(Object.keys(FIELD_LABELS) as CardFieldKey[]).map((key) => (
                  <label
                    key={key}
                    className="flex cursor-pointer items-center gap-2 text-xs"
                  >
                    <Checkbox
                      checked={config.fields[key]}
                      onCheckedChange={(checked) =>
                        setConfig((c) => ({
                          ...c,
                          fields: { ...c.fields, [key]: checked === true },
                        }))
                      }
                    />
                    <span>{FIELD_LABELS[key]}</span>
                  </label>
                ))}
              </div>
            </TabsContent>

            {/* 5. Workflow Builder */}
            <TabsContent value="workflow" className="space-y-4 pt-3">
              {/* Full-width Visual React Flow Graph */}
              <WorkflowFlow
                columns={config.columns}
                transitions={config.transitions}
                rules={config.workflowRules}
                itemCounts={columnItemCounts}
                enforceTransitions={config.enforceTransitions}
                onToggleEnforce={(checked) =>
                  setConfig((c) => ({ ...c, enforceTransitions: checked }))
                }
                onToggleTransition={toggleTransition}
                selectedStageId={wfFromStage}
                onSelectStage={(stageId) => {
                  setWfFromStage(stageId);
                  setNewRuleTrigger(stageId);
                }}
              />

              <div className="grid gap-4 lg:grid-cols-2">
                {/* Stage Transitions Matrix */}
              <div className="space-y-3 rounded-lg border p-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-medium">
                      <GitBranchIcon className="size-4 text-blue-600" />
                      Stage Transitions
                    </p>
                    <p className="text-muted-foreground text-xs">
                      Control which stages cards are allowed to move to.
                    </p>
                  </div>
                  <Switch
                    checked={config.enforceTransitions}
                    onCheckedChange={(checked) =>
                      setConfig((c) => ({ ...c, enforceTransitions: checked }))
                    }
                  />
                </div>

                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <p className="text-muted-foreground text-[11px] font-medium uppercase">
                      From Stage
                    </p>
                    <Select
                      value={wfFromStage}
                      onValueChange={(v: string | null) =>
                        v && setWfFromStage(v)
                      }
                    >
                      <SelectTrigger size="sm" className="w-full">
                        <SelectValue>
                          {getColumn(wfFromStage, config.columns).name}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {config.columns.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-muted-foreground text-[11px] font-medium uppercase">
                      Allowed Next Stages
                    </p>
                    <div className="flex flex-wrap gap-1.5 rounded-md border bg-muted/20 p-2">
                      {config.columns
                        .filter((c) => c.id !== wfFromStage)
                        .map((c) => {
                          const checked = (
                            config.transitions[wfFromStage] ?? []
                          ).includes(c.id);
                          return (
                            <label
                              key={c.id}
                              className="flex cursor-pointer items-center gap-1.5 rounded border bg-background px-2 py-1 text-xs"
                            >
                              <Checkbox
                                checked={checked}
                                onCheckedChange={(val) =>
                                  toggleTransition(
                                    wfFromStage,
                                    c.id,
                                    val === true
                                  )
                                }
                              />
                              <span
                                className={cn("size-2 rounded-full", c.dot)}
                              />
                              <span>{c.name}</span>
                            </label>
                          );
                        })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Automation Rules Builder */}
              <div className="space-y-3 rounded-lg border p-3">
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-medium">
                    <ZapIcon className="size-4 text-amber-500" />
                    Automation Rules
                  </p>
                  <p className="text-muted-foreground text-xs">
                    Automatically update status, sub status, tags, or alerts
                    when an item enters a stage.
                  </p>
                </div>

                <div className="space-y-1.5">
                  {config.workflowRules.map((rule) => {
                    const stageName = getColumn(
                      rule.triggerStageId,
                      config.columns
                    ).name;
                    const actionLabel =
                      rule.actionType === "set_status_tag"
                        ? `Set Status = "${rule.actionValue}"`
                        : rule.actionType === "set_sub_status"
                          ? `Set Sub Status = "${rule.actionValue}"`
                          : rule.actionType === "add_tag"
                            ? `Add Tag "${rule.actionValue}"`
                            : rule.actionType === "clear_alert"
                              ? "Clear Delayed / No-Show alert"
                              : "Convert Appointment to Order";
                    return (
                      <div
                        key={rule.id}
                        className="flex items-center justify-between gap-2 rounded-md border bg-muted/20 px-2.5 py-1.5 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <Switch
                            checked={rule.enabled}
                            onCheckedChange={(val) =>
                              toggleWorkflowRule(rule.id, val)
                            }
                          />
                          <span className="truncate">
                            When moved to <strong>{stageName}</strong> →{" "}
                            <span className="text-muted-foreground">
                              {actionLabel}
                            </span>
                          </span>
                        </div>
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          onClick={() => deleteWorkflowRule(rule.id)}
                        >
                          <Trash2Icon className="size-3" />
                        </Button>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2 rounded-md border border-dashed p-2">
                  <Select
                    value={newRuleTrigger}
                    onValueChange={(v: string | null) =>
                      v && setNewRuleTrigger(v)
                    }
                  >
                    <SelectTrigger size="sm" className="w-32">
                      <SelectValue>
                        To: {getColumn(newRuleTrigger, config.columns).name}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {config.columns.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          To: {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={newRuleAction}
                    onValueChange={(v: string | null) =>
                      v && setNewRuleAction(v as WorkflowActionType)
                    }
                  >
                    <SelectTrigger size="sm" className="w-40">
                      <SelectValue>
                        {newRuleAction === "set_status_tag"
                          ? "Set Status Tag"
                          : newRuleAction === "set_sub_status"
                            ? "Set Sub Status"
                            : newRuleAction === "add_tag"
                              ? "Add Tag"
                              : newRuleAction === "clear_alert"
                                ? "Clear Delayed Alert"
                                : "Convert to Order"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="set_status_tag">
                        Set Status Tag
                      </SelectItem>
                      <SelectItem value="set_sub_status">
                        Set Sub Status
                      </SelectItem>
                      <SelectItem value="add_tag">Add Tag</SelectItem>
                      <SelectItem value="clear_alert">
                        Clear Delayed Alert
                      </SelectItem>
                      <SelectItem value="convert_to_order">
                        Convert to Order
                      </SelectItem>
                    </SelectContent>
                  </Select>

                  {(newRuleAction === "set_status_tag" ||
                    newRuleAction === "set_sub_status" ||
                    newRuleAction === "add_tag") && (
                    <Input
                      value={newRuleValue}
                      onChange={(e) => setNewRuleValue(e.target.value)}
                      placeholder="Value..."
                      className="h-8 min-w-28 flex-1 text-xs"
                    />
                  )}

                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={addWorkflowRule}
                  >
                    <PlusIcon className="size-3.5" />
                    Add rule
                  </Button>
                </div>
              </div>
              </div>

              {/* Board Display Switches */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="text-sm font-medium">
                      Auto-convert appointments
                    </p>
                    <p className="text-muted-foreground text-xs">
                      Promote appointments to orders when dropped in an order
                      column.
                    </p>
                  </div>
                  <Switch
                    checked={config.autoConvertAppointmentToOrder}
                    onCheckedChange={(checked) =>
                      setConfig((c) => ({
                        ...c,
                        autoConvertAppointmentToOrder: checked,
                      }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="text-sm font-medium">Show WIP limits</p>
                    <p className="text-muted-foreground text-xs">
                      Highlight columns exceeding Min/Max item counts.
                    </p>
                  </div>
                  <Switch
                    checked={config.showWipLimits}
                    onCheckedChange={(checked) =>
                      setConfig((c) => ({ ...c, showWipLimits: checked }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="text-sm font-medium">Show column totals</p>
                    <p className="text-muted-foreground text-xs">
                      Display total dollar value in column headers.
                    </p>
                  </div>
                  <Switch
                    checked={config.showColumnTotals}
                    onCheckedChange={(checked) =>
                      setConfig((c) => ({ ...c, showColumnTotals: checked }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="text-sm font-medium">Hide empty columns</p>
                    <p className="text-muted-foreground text-xs">
                      Only show columns that have matching items.
                    </p>
                  </div>
                  <Switch
                    checked={config.hideEmptyColumns}
                    onCheckedChange={(checked) =>
                      setConfig((c) => ({ ...c, hideEmptyColumns: checked }))
                    }
                  />
                </div>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <p className="text-sm font-medium">Column width</p>
                  <p className="text-muted-foreground text-xs">
                    Adjust horizontal column sizing.
                  </p>
                </div>
                <ToggleGroup
                  type="single"
                  variant="outline"
                  size="sm"
                  spacing={0}
                  value={config.columnSize}
                  onValueChange={(v) =>
                    v &&
                    setConfig((c) => ({
                      ...c,
                      columnSize: v as ColumnSize,
                    }))
                  }
                >
                  <ToggleGroupItem value="compact">Compact</ToggleGroupItem>
                  <ToggleGroupItem value="default">Default</ToggleGroupItem>
                  <ToggleGroupItem value="wide">Wide</ToggleGroupItem>
                </ToggleGroup>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter className="sm:justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setConfig(DEFAULT_BOARD_CONFIG);
                setActiveQuickFilters([]);
              }}
            >
              <RotateCcwIcon className="size-3.5" />
              Reset to defaults
            </Button>
            <DialogClose asChild>
              <Button>Done</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Filter Modal */}
      <Dialog open={filterOpen} onOpenChange={setFilterOpen}>
        <DialogContent className="sm:max-w-md" initialFocus={false}>
          <DialogHeader>
            <DialogTitle>Filter</DialogTitle>
            <DialogDescription>
              Filter orders and appointments by date, creator, status, tag, or
              delay status.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-1">
            <ToggleGroup
              type="single"
              variant="outline"
              size="sm"
              spacing={0}
              className="w-full"
              value={filterDateBy}
              onValueChange={(v) =>
                v && setFilterDateBy(v as "created" | "delivery")
              }
            >
              <ToggleGroupItem value="created" className="flex-1">
                Created Date
              </ToggleGroupItem>
              <ToggleGroupItem value="delivery" className="flex-1">
                Estimated delivery date
              </ToggleGroupItem>
            </ToggleGroup>

            <FieldGroup>
              <Field>
                <FieldLabel>Created By</FieldLabel>
                <Select
                  value={filterCreatedBy}
                  onValueChange={(v: string | null) =>
                    v && setFilterCreatedBy(v)
                  }
                >
                  <SelectTrigger size="sm" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All creators</SelectItem>
                    {allCreators.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel>By Status</FieldLabel>
                <Select
                  value={filterStatus}
                  onValueChange={(v: string | null) => v && setFilterStatus(v)}
                >
                  <SelectTrigger size="sm" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    {config.columns.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel>By Tag</FieldLabel>
                <Select
                  value={filterTag}
                  onValueChange={(v: string | null) => v && setFilterTag(v)}
                >
                  <SelectTrigger size="sm" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All tags</SelectItem>
                    {allTags.map((tag) => (
                      <SelectItem key={tag} value={tag}>
                        {tag}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </FieldGroup>

            <label className="flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2.5 text-sm">
              <span>Delayed Order</span>
              <Checkbox
                checked={filterDelayedOnly}
                onCheckedChange={(checked) =>
                  setFilterDelayedOnly(checked === true)
                }
              />
            </label>
          </div>

          <DialogFooter className="sm:justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setFilterCreatedBy("all");
                setFilterStatus("all");
                setFilterTag("all");
                setFilterDelayedOnly(false);
              }}
            >
              Reset
            </Button>
            <DialogClose asChild>
              <Button>Apply</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Sort Orders Modal */}
      <Dialog open={sortOpen} onOpenChange={setSortOpen}>
        <DialogContent className="sm:max-w-md" initialFocus={false}>
          <DialogHeader>
            <DialogTitle>Sort Orders</DialogTitle>
            <DialogDescription>
              Choose how cards are ordered across columns.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-1">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Sort Field
              </p>
              <div className="grid gap-2">
                {(
                  [
                    { id: "delivery", label: "By Estimated Delivery Date" },
                    { id: "created", label: "By Created Date" },
                    { id: "value", label: "By Order Value ($)" },
                    { id: "manual", label: "Manual (Drag Order)" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSortBy(opt.id)}
                    className={cn(
                      "flex items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                      sortBy === opt.id
                        ? "border-primary bg-primary/5 font-medium"
                        : "hover:bg-muted/40"
                    )}
                  >
                    <span>{opt.label}</span>
                    {sortBy === opt.id && (
                      <CheckCircle2Icon className="text-primary size-4" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Show
              </p>
              <ToggleGroup
                type="single"
                variant="outline"
                size="sm"
                spacing={0}
                className="w-full"
                value={sortDir}
                onValueChange={(v) => v && setSortDir(v as "desc" | "asc")}
              >
                <ToggleGroupItem value="desc" className="flex-1">
                  Newest First (Descending)
                </ToggleGroupItem>
                <ToggleGroupItem value="asc" className="flex-1">
                  Oldest First (Ascending)
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button className="w-full">Apply</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
