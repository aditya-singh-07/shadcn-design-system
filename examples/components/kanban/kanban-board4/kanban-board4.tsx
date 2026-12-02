"use client";

import { useMemo, useState, type SyntheticEvent } from "react";
import {
  ArrowDownIcon,
  ArrowDownWideNarrowIcon,
  ArrowUpIcon,
  CalendarClockIcon,
  CarIcon,
  CheckCircle2Icon,
  CopyIcon,
  FileTextIcon,
  KanbanIcon,
  ListFilterIcon,
  ListIcon,
  MapPinIcon,
  MergeIcon,
  MessageCircleIcon,
  MoreHorizontalIcon,
  MoveRightIcon,
  PhoneIcon,
  PlusIcon,
  RotateCcwIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  SplitIcon,
  Trash2Icon,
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
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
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
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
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
  InputGroupText,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  ALL_STAGES,
  DEFAULT_BOARD_CONFIG,
  PRESET_CONFIGS,
  STAGE_COLORS,
  createInitialItems,
  type BoardConfig,
  type BoardPreset,
  type CardAccent,
  type CardDensity,
  type CardFieldKey,
  type ColumnSize,
  type DefaultSort,
  type ItemKind,
  type ServiceItem,
  type StageConfig,
  type StageGroup,
} from "./data";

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
  default: "auto-cols-[20rem]",
  wide: "auto-cols-[23rem]",
};

const CARD_DENSITY_CLASS: Record<CardDensity, string> = {
  compact: "gap-1.5 p-2.5",
  comfortable: "gap-2.5 p-3",
  detailed: "gap-3 p-3.5",
};

function getCardAccentClass(
  accent: CardAccent,
  stageDot: string
): string | undefined {
  if (accent === "none") return undefined;
  const color = STAGE_COLORS.find((c) => c.dot === stageDot);
  if (!color) return undefined;
  return accent === "left"
    ? cn("border-l-[3px]", color.borderL)
    : cn("border-t-2", color.borderT);
}

const getStage = (
  id: string,
  stages: StageConfig[] = ALL_STAGES
): StageConfig =>
  stages.find(
    (stage) =>
      stage.id === id || stage.mergedStages?.some((m) => m.id === id)
  ) ?? stages[0];

const resolveColumnId = (id: string, stages: StageConfig[]): string =>
  getStage(id, stages).id;

function mergeVisible(
  all: ServiceItem[],
  visible: ServiceItem[],
  stages: StageConfig[],
  autoConvert: boolean
): ServiceItem[] {
  const visibleIds = new Set(visible.map((item) => item.id));
  const queue = [...visible];
  let nextOrderNum = 1353;

  return all.map((item) => {
    if (!visibleIds.has(item.id)) return item;
    const updated = queue.shift()!;
    const currentResolved = resolveColumnId(item.column, stages);
    const targetColumn =
      updated.column === currentResolved ? item.column : updated.column;
    const targetStage = getStage(targetColumn, stages);

    if (
      autoConvert &&
      updated.kind === "appointment" &&
      targetStage.group === "order"
    ) {
      return {
        ...updated,
        column: targetColumn,
        kind: "order",
        reference: `#${nextOrderNum++}`,
        statusTag: "CREATED",
        alertLabel: undefined,
      };
    }

    return {
      ...updated,
      column: targetColumn,
    };
  });
}

type Draft = {
  kind: ItemKind;
  column: string;
  customerName: string;
  phone: string;
  vehicle: string;
  registration: string;
  value: string;
  dateLabel: string;
};

const emptyDraft = (column = "requested"): Draft => {
  const stage = getStage(column);
  return {
    kind: stage.group,
    column,
    customerName: "",
    phone: "",
    vehicle: "",
    registration: "",
    value: stage.group === "order" ? "250" : "0",
    dateLabel: "November 15th 2026, 11:00 AM",
  };
};

const FIELD_LABELS: Record<CardFieldKey, string> = {
  reference: "Reference # & status",
  value: "Order value ($)",
  vehicle: "Vehicle & registration",
  phone: "Customer phone",
  tags: "Tags & Bill-to badges",
  delayOrStatus: "Delay / No-Show badge",
  createdBy: "Created by",
  deliveryDate: "Delivery / slot date",
  quickActions: "Quick action buttons",
};

function ItemMenu({
  item,
  stages,
  onMove,
  onConvert,
  onDuplicate,
  onDelete,
}: {
  item: ServiceItem;
  stages: StageConfig[];
  onMove: (column: string) => void;
  onConvert: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild {...dndGuard}>
        <Button
          variant="ghost"
          size="icon-xs"
          className="text-muted-foreground -my-1 -mr-1"
          aria-label={`Actions for ${item.reference}`}
        >
          <MoreHorizontalIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48" {...dndGuard}>
        {item.kind === "appointment" && (
          <>
            <DropdownMenuItem onSelect={onConvert}>
              <CheckCircle2Icon />
              Convert to Repair Order
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <MoveRightIcon />
            Move to stage
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent {...dndGuard}>
            <DropdownMenuRadioGroup value={item.column} onValueChange={onMove}>
              {stages.map((stage) => (
                <DropdownMenuRadioItem key={stage.id} value={stage.id}>
                  {stage.name}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem onSelect={onDuplicate}>
          <CopyIcon />
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={onDelete}>
          <Trash2Icon />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function KanbanBoard4() {
  const [items, setItems] = useState<ServiceItem[]>(() => createInitialItems());
  const [config, setConfig] = useState<BoardConfig>(DEFAULT_BOARD_CONFIG);
  const [view, setView] = useState<"board" | "list">("board");
  const [search, setSearch] = useState("");
  const [alertsOnly, setAlertsOnly] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [configOpen, setConfigOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(() => emptyDraft());
  const [newStageName, setNewStageName] = useState("");
  const [newStageGroup, setNewStageGroup] = useState<StageGroup>("order");
  const [newStageDot, setNewStageDot] = useState<string>(STAGE_COLORS[0].dot);
  const [mergeFirstId, setMergeFirstId] = useState<string>("requested");
  const [mergeSecondId, setMergeSecondId] = useState<string>("confirmed");
  const [mergeName, setMergeName] = useState("");

  const visibleItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = items.filter((item) => {
      if (item.kind === "appointment" && !config.includeAppointments)
        return false;
      if (item.kind === "order" && !config.includeOrders) return false;
      const resolvedCol = resolveColumnId(item.column, config.stages);
      if (!config.visibleStages.includes(resolvedCol)) return false;
      if (alertsOnly && !item.alertLabel) return false;
      if (q) {
        const haystack = [
          item.reference,
          item.customerName,
          item.phone ?? "",
          item.vehicle,
          item.registration,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (config.defaultSort === "value-desc") {
      return [...filtered].sort((a, b) => b.value - a.value);
    }
    if (config.defaultSort === "date-asc") {
      return [...filtered].sort((a, b) => a.dateTimestamp - b.dateTimestamp);
    }
    return filtered;
  }, [items, config, alertsOnly, search]);

  const boardItems = useMemo(
    () =>
      visibleItems.map((item) => ({
        ...item,
        column: resolveColumnId(item.column, config.stages),
      })),
    [visibleItems, config.stages]
  );

  const activeStages = useMemo(() => {
    const configured = config.stages.filter((stage) =>
      config.visibleStages.includes(stage.id)
    );
    if (!config.hideEmptyColumns) return configured;
    return configured.filter((stage) =>
      boardItems.some((item) => item.column === stage.id)
    );
  }, [config.stages, config.visibleStages, config.hideEmptyColumns, boardItems]);

  const activeColumn = activeId
    ? items.find((item) => item.id === activeId)?.column
    : undefined;

  const applyPreset = (preset: Exclude<BoardPreset, "custom">) => {
    setConfig((current) => ({
      ...current,
      ...PRESET_CONFIGS[preset],
    }));
  };

  const toggleStage = (stageId: string, checked: boolean) => {
    setConfig((current) => {
      const nextStages = checked
        ? [...current.visibleStages, stageId]
        : current.visibleStages.filter((id) => id !== stageId);
      return {
        ...current,
        preset: "custom",
        visibleStages: current.stages
          .filter((s) => nextStages.includes(s.id))
          .map((s) => s.id),
      };
    });
  };

  const renameStage = (stageId: string, name: string) => {
    setConfig((current) => ({
      ...current,
      preset: "custom",
      stages: current.stages.map((s) =>
        s.id === stageId ? { ...s, name } : s
      ),
    }));
  };

  const recolorStage = (stageId: string, dot: string) => {
    setConfig((current) => ({
      ...current,
      preset: "custom",
      stages: current.stages.map((s) => (s.id === stageId ? { ...s, dot } : s)),
    }));
  };

  const moveStageOrder = (stageId: string, direction: -1 | 1) => {
    setConfig((current) => {
      const idx = current.stages.findIndex((s) => s.id === stageId);
      const targetIdx = idx + direction;
      if (idx === -1 || targetIdx < 0 || targetIdx >= current.stages.length)
        return current;
      const next = [...current.stages];
      const [moved] = next.splice(idx, 1);
      next.splice(targetIdx, 0, moved);
      return {
        ...current,
        preset: "custom",
        stages: next,
        visibleStages: next
          .filter((s) => current.visibleStages.includes(s.id))
          .map((s) => s.id),
      };
    });
  };

  const addCustomStage = () => {
    const name = newStageName.trim();
    if (!name) return;
    const id = `custom_${name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")}_${Date.now().toString().slice(-4)}`;
    const newStage: StageConfig = {
      id,
      name,
      group: newStageGroup,
      dot: newStageDot,
      defaultVisible: true,
    };
    setConfig((current) => ({
      ...current,
      preset: "custom",
      stages: [...current.stages, newStage],
      visibleStages: [...current.visibleStages, id],
    }));
    setNewStageName("");
  };

  const deleteStage = (stageId: string) => {
    setConfig((current) => {
      if (current.stages.length <= 1) return current;
      const remaining = current.stages.filter((s) => s.id !== stageId);
      const fallbackId = remaining[0].id;
      setItems((prev) =>
        prev.map((item) =>
          item.column === stageId ? { ...item, column: fallbackId } : item
        )
      );
      return {
        ...current,
        preset: "custom",
        stages: remaining,
        visibleStages: current.visibleStages.filter((id) => id !== stageId),
      };
    });
  };

  const mergeStages = () => {
    if (!mergeFirstId || !mergeSecondId || mergeFirstId === mergeSecondId)
      return;
    setConfig((current) => {
      const first = current.stages.find((s) => s.id === mergeFirstId);
      const second = current.stages.find((s) => s.id === mergeSecondId);
      if (!first || !second) return current;

      const combinedSources = [
        ...(first.mergedStages ?? [first]),
        ...(second.mergedStages ?? [second]),
      ];

      const merged: StageConfig = {
        ...first,
        name: mergeName.trim() || `${first.name} + ${second.name}`,
        group: second.group,
        mergedStages: combinedSources,
      };

      const nextStages = current.stages
        .filter((s) => s.id !== second.id)
        .map((s) => (s.id === first.id ? merged : s));

      const nextVisible = current.visibleStages.filter(
        (id) => id !== second.id
      );
      if (!nextVisible.includes(first.id)) {
        nextVisible.push(first.id);
      }

      return {
        ...current,
        preset: "custom",
        stages: nextStages,
        visibleStages: nextStages
          .filter((s) => nextVisible.includes(s.id))
          .map((s) => s.id),
      };
    });
    setMergeName("");
  };

  const unmergeStage = (stageId: string) => {
    setConfig((current) => {
      const target = current.stages.find((s) => s.id === stageId);
      if (!target?.mergedStages?.length) return current;
      const restored = target.mergedStages;
      const idx = current.stages.findIndex((s) => s.id === stageId);
      const nextStages = [
        ...current.stages.slice(0, idx),
        ...restored,
        ...current.stages.slice(idx + 1),
      ];
      const restoredIds = restored.map((s) => s.id);
      const nextVisible = Array.from(
        new Set([...current.visibleStages, ...restoredIds])
      );
      return {
        ...current,
        preset: "custom",
        stages: nextStages,
        visibleStages: nextStages
          .filter((s) => nextVisible.includes(s.id))
          .map((s) => s.id),
      };
    });
  };

  const resetConfig = () => {
    setConfig(DEFAULT_BOARD_CONFIG);
  };

  const moveItem = (id: string, targetColumn: string) => {
    const targetStage = getStage(targetColumn, config.stages);
    setItems((current) =>
      current.map((item) => {
        if (item.id !== id) return item;
        const shouldConvert =
          config.autoConvertOnOrderDrop &&
          item.kind === "appointment" &&
          targetStage.group === "order";
        return {
          ...item,
          column: targetColumn,
          ...(shouldConvert
            ? {
                kind: "order" as const,
                reference: `#${Math.floor(1353 + Math.random() * 90)}`,
                statusTag: "CREATED",
                alertLabel: undefined,
              }
            : item.kind === "appointment" && targetColumn === "confirmed"
              ? { statusTag: "CONFIRMED", alertLabel: undefined }
              : {}),
        };
      })
    );
  };

  const convertToOrder = (id: string) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              kind: "order",
              column: "open",
              reference: `#${1350 + current.length}`,
              statusTag: "CREATED",
              alertLabel: undefined,
            }
          : item
      )
    );
  };

  const duplicateItem = (id: string) => {
    setItems((current) => {
      const idx = current.findIndex((i) => i.id === id);
      if (idx === -1) return current;
      const src = current[idx];
      const copy: ServiceItem = {
        ...src,
        id: `${src.id}-copy-${Date.now()}`,
        reference: `${src.reference} (copy)`,
      };
      return [...current.slice(0, idx + 1), copy, ...current.slice(idx + 1)];
    });
  };

  const deleteItem = (id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  };

  const sortStage = (stageId: string, by: "value" | "date") => {
    setItems((current) => {
      const inStage = current
        .filter((item) => item.column === stageId)
        .sort((a, b) =>
          by === "value"
            ? b.value - a.value
            : a.dateTimestamp - b.dateTimestamp
        );
      return [...current.filter((item) => item.column !== stageId), ...inStage];
    });
  };

  const openCreate = (column?: string) => {
    setDraft(emptyDraft(column ?? activeStages[0]?.id ?? "requested"));
    setCreateOpen(true);
  };

  const saveDraft = () => {
    if (!draft.customerName.trim() || !draft.vehicle.trim()) return;
    const isOrder = draft.kind === "order";
    const nextItem: ServiceItem = {
      id: `${draft.kind}-${Date.now()}`,
      column: draft.column,
      name: `${draft.customerName} — ${draft.vehicle}`,
      kind: draft.kind,
      reference: isOrder
        ? `#${1353 + items.length}`
        : `APT-${103 + items.length}`,
      statusTag: isOrder ? "CREATED" : "REQUESTED",
      customerName: draft.customerName.trim(),
      phone: draft.phone.trim() || undefined,
      vehicle: draft.vehicle.trim(),
      registration: draft.registration.trim().toUpperCase() || "PENDING",
      value: isOrder ? Math.max(0, Number(draft.value) || 0) : 0,
      createdBy: "Aditya Singh",
      createdAgo: "Just now",
      dateLabel: draft.dateLabel.trim() || "TBD",
      dateTimestamp: Date.now(),
    };
    setItems((current) => [nextItem, ...current]);
    setCreateOpen(false);
  };

  const appointmentCount = visibleItems.filter(
    (i) => i.kind === "appointment"
  ).length;
  const orderCount = visibleItems.filter((i) => i.kind === "order").length;
  const totalValue = visibleItems.reduce((sum, i) => sum + i.value, 0);

  return (
    <div className="bg-background flex h-svh w-full flex-col overflow-hidden">
      <header className="flex shrink-0 flex-wrap items-center gap-3 border-b px-4 py-3 sm:px-6">
        <div className="min-w-0 flex-1 basis-full lg:basis-auto">
          <Breadcrumb>
            <BreadcrumbList className="text-sm">
              <BreadcrumbItem>
                <BreadcrumbLink href="#">Service Center</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="text-muted-foreground">
                  Appointments &amp; Orders
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h1 className="text-lg font-semibold">Service Pipeline</h1>
            <p className="text-muted-foreground text-sm tabular-nums">
              {appointmentCount} appointments · {orderCount} orders ·{" "}
              {currency.format(totalValue)}
            </p>
          </div>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto">
          <div className="relative w-full sm:w-64">
            <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Customer, phone, or reg..."
              className="h-8 pl-8 text-xs"
            />
          </div>

          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            spacing={0}
            aria-label="Board preset"
            value={config.preset === "custom" ? "" : config.preset}
            onValueChange={(value) =>
              value && applyPreset(value as Exclude<BoardPreset, "custom">)
            }
          >
            <ToggleGroupItem value="unified">Unified</ToggleGroupItem>
            <ToggleGroupItem value="appointments">Appointments</ToggleGroupItem>
            <ToggleGroupItem value="orders">Orders</ToggleGroupItem>
          </ToggleGroup>

          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            spacing={0}
            aria-label="View"
            value={view}
            onValueChange={(value) =>
              value && setView(value as "board" | "list")
            }
          >
            <ToggleGroupItem value="board" aria-label="Board view">
              <KanbanIcon />
            </ToggleGroupItem>
            <ToggleGroupItem value="list" aria-label="List view">
              <ListIcon />
            </ToggleGroupItem>
          </ToggleGroup>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="outline">
                <ListFilterIcon />
                <span className="hidden sm:inline">Filter</span>
                {alertsOnly && (
                  <Badge variant="secondary" className="h-4 min-w-4 px-1">
                    1
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuLabel>Items</DropdownMenuLabel>
              <DropdownMenuCheckboxItem
                checked={config.includeAppointments}
                onSelect={(e) => e.preventDefault()}
                onCheckedChange={(checked) =>
                  setConfig((c) => ({
                    ...c,
                    includeAppointments: checked === true,
                  }))
                }
              >
                Appointments
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={config.includeOrders}
                onSelect={(e) => e.preventDefault()}
                onCheckedChange={(checked) =>
                  setConfig((c) => ({
                    ...c,
                    includeOrders: checked === true,
                  }))
                }
              >
                Repair Orders
              </DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={alertsOnly}
                onSelect={(e) => e.preventDefault()}
                onCheckedChange={(checked) => setAlertsOnly(checked === true)}
              >
                Delayed / No-Show only
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            size="sm"
            variant="outline"
            onClick={() => setConfigOpen(true)}
          >
            <SlidersHorizontalIcon />
            <span className="hidden sm:inline">Configure</span>
          </Button>

          <Button size="sm" onClick={() => openCreate()}>
            <PlusIcon />
            <span className="hidden sm:inline">New</span>
          </Button>
        </div>
      </header>

      {view === "board" ? (
        <div className="min-h-0 flex-1 overflow-x-auto p-4 sm:p-6">
          <KanbanProvider
            columns={activeStages}
            data={boardItems}
            onDataChange={(next) =>
              setItems((current) =>
                mergeVisible(
                  current,
                  next,
                  config.stages,
                  config.autoConvertOnOrderDrop
                )
              )
            }
            onDragStart={(event) => setActiveId(String(event.active.id))}
            onDragEnd={() => setActiveId(null)}
            onDragCancel={() => setActiveId(null)}
            className={cn(
              "min-w-max gap-3",
              COLUMN_SIZE_CLASS[config.columnSize]
            )}
          >
            {(stage) => {
              const stageItems = boardItems.filter(
                (item) => item.column === stage.id
              );
              const stageTotal = stageItems.reduce(
                (sum, item) => sum + item.value,
                0
              );
              const isOverWip =
                config.wipLimit > 0 && stageItems.length > config.wipLimit;

              return (
                <KanbanBoard
                  key={stage.id}
                  id={stage.id}
                  className={cn(
                    "bg-muted/50 divide-y-0 rounded-xl border-0 text-sm shadow-none ring-1 [&>[data-slot=scroll-area]]:min-h-0 [&>[data-slot=scroll-area]]:flex-1 [&_[data-slot=scroll-area-viewport]>div]:block!",
                    isOverWip
                      ? "ring-amber-500/60"
                      : activeColumn === stage.id
                        ? "ring-primary/30"
                        : "ring-transparent"
                  )}
                >
                  <KanbanHeader className="px-3 pt-3 pb-1 text-sm font-medium">
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden
                        className={cn(
                          "size-2 shrink-0 rounded-full",
                          stage.dot
                        )}
                      />
                      <span>{stage.name}</span>
                      {config.showStageTypeBadge && (
                        <Badge
                          variant="outline"
                          className="h-4 px-1 text-[10px] font-normal uppercase"
                        >
                          {stage.group === "appointment" ? "Apt" : "Order"}
                        </Badge>
                      )}
                      <span
                        className={cn(
                          "tabular-nums",
                          isOverWip
                            ? "font-semibold text-amber-600 dark:text-amber-400"
                            : "text-muted-foreground"
                        )}
                      >
                        {stageItems.length}
                        {config.wipLimit > 0 ? `/${config.wipLimit}` : ""}
                      </span>
                      {config.showColumnTotals && stageTotal > 0 && (
                        <span className="text-muted-foreground ml-auto text-xs font-normal tabular-nums">
                          {currency.format(stageTotal)}
                        </span>
                      )}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            className={cn(
                              "text-muted-foreground",
                              (!config.showColumnTotals || stageTotal === 0) &&
                                "ml-auto"
                            )}
                            aria-label={`${stage.name} options`}
                          >
                            <MoreHorizontalIcon />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-44">
                          <DropdownMenuItem
                            onSelect={() => openCreate(stage.id)}
                          >
                            <PlusIcon />
                            Add to {stage.name}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onSelect={() => sortStage(stage.id, "value")}
                          >
                            <ArrowDownWideNarrowIcon />
                            Sort by value
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() => sortStage(stage.id, "date")}
                          >
                            <CalendarClockIcon />
                            Sort by date
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </KanbanHeader>

                  <KanbanCards<ServiceItem> id={stage.id} className="gap-2.5 p-2">
                    {(item) => (
                      <KanbanCard
                        key={item.id}
                        {...item}
                        className={cn(
                          "rounded-xl shadow-none",
                          CARD_DENSITY_CLASS[config.cardDensity],
                          getCardAccentClass(config.cardAccent, stage.dot)
                        )}
                      >
                        {/* Top row: reference + status badge + value + menu */}
                        {(config.fields.reference || config.fields.value) && (
                          <div className="flex items-center justify-between gap-2">
                            {config.fields.reference ? (
                              <div className="flex min-w-0 items-center gap-1.5">
                                <span className="text-xs font-semibold tabular-nums">
                                  {item.reference}
                                </span>
                                <Badge
                                  variant={
                                    item.kind === "order"
                                      ? "default"
                                      : "secondary"
                                  }
                                  className="h-5 rounded px-1.5 text-[10px] font-semibold tracking-wide uppercase"
                                >
                                  {item.statusTag}
                                </Badge>
                              </div>
                            ) : (
                              <span />
                            )}
                            <div className="flex shrink-0 items-center gap-1.5">
                              {config.fields.value && item.value > 0 && (
                                <span className="text-sm font-semibold tabular-nums">
                                  {currency.format(item.value)}
                                </span>
                              )}
                              <ItemMenu
                                item={item}
                                stages={activeStages}
                                onMove={(target) => moveItem(item.id, target)}
                                onConvert={() => convertToOrder(item.id)}
                                onDuplicate={() => duplicateItem(item.id)}
                                onDelete={() => deleteItem(item.id)}
                              />
                            </div>
                          </div>
                        )}

                        {/* Customer & Vehicle */}
                        <div className="grid gap-1 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium">
                              {item.customerName}
                            </span>
                            {config.fields.vehicle ? (
                              <span className="text-muted-foreground flex items-center gap-1 font-mono text-[11px]">
                                <CarIcon className="size-3" />
                                {item.registration}
                              </span>
                            ) : (
                              !config.fields.reference &&
                              !config.fields.value && (
                                <ItemMenu
                                  item={item}
                                  stages={activeStages}
                                  onMove={(target) => moveItem(item.id, target)}
                                  onConvert={() => convertToOrder(item.id)}
                                  onDuplicate={() => duplicateItem(item.id)}
                                  onDelete={() => deleteItem(item.id)}
                                />
                              )
                            )}
                          </div>
                          {config.fields.vehicle && (
                            <p className="text-muted-foreground line-clamp-1">
                              {item.vehicle}
                            </p>
                          )}
                        </div>

                        {/* Optional phone & tags */}
                        {((config.fields.phone && item.phone) ||
                          (config.fields.tags &&
                            (item.customerBadge ||
                              item.tag ||
                              item.billTo))) && (
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                            {config.fields.phone && item.phone && (
                              <span className="text-muted-foreground flex items-center gap-1 tabular-nums">
                                <PhoneIcon className="size-3" />
                                {item.phone}
                              </span>
                            )}
                            {config.fields.tags && item.customerBadge && (
                              <Badge
                                variant="secondary"
                                className="h-4 px-1 text-[10px]"
                              >
                                {item.customerBadge}
                              </Badge>
                            )}
                            {config.fields.tags && item.tag && (
                              <Badge
                                variant="outline"
                                className="h-4 px-1 text-[10px]"
                              >
                                {item.tag}
                              </Badge>
                            )}
                            {config.fields.tags && item.billTo && (
                              <span className="text-muted-foreground">
                                Bill to: {item.billTo}
                              </span>
                            )}
                          </div>
                        )}

                        {/* Delay or No-Show alert */}
                        {config.fields.delayOrStatus && item.alertLabel && (
                          <div>
                            <Badge
                              variant={
                                item.alertTone === "destructive"
                                  ? "destructive"
                                  : "outline"
                              }
                              className={cn(
                                "h-5 text-[11px] font-normal",
                                item.alertTone === "warning" &&
                                  "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                              )}
                            >
                              {item.alertLabel}
                            </Badge>
                          </div>
                        )}

                        {/* Created by + Date */}
                        {(config.fields.createdBy ||
                          config.fields.deliveryDate) && (
                          <div className="text-muted-foreground space-y-0.5 border-t pt-2 text-[11px]">
                            {config.fields.createdBy && (
                              <p className="line-clamp-1">
                                Created By: {item.createdBy} · {item.createdAgo}
                              </p>
                            )}
                            {config.fields.deliveryDate && (
                              <p className="line-clamp-1">
                                {item.kind === "order"
                                  ? "Est. Delivery: "
                                  : "Slot: "}
                                {item.dateLabel}
                              </p>
                            )}
                          </div>
                        )}

                        {/* Quick actions */}
                        {config.fields.quickActions && (
                          <div
                            className="flex items-center justify-between gap-2 pt-0.5"
                            {...dndGuard}
                          >
                            {item.kind === "appointment" ? (
                              <div className="flex items-center gap-1.5">
                                {item.column === "requested" && (
                                  <Button
                                    size="xs"
                                    variant="secondary"
                                    onClick={() =>
                                      moveItem(item.id, "confirmed")
                                    }
                                  >
                                    <CheckCircle2Icon className="size-3" />
                                    Confirm
                                  </Button>
                                )}
                                <Button
                                  size="xs"
                                  variant="outline"
                                  onClick={() => convertToOrder(item.id)}
                                >
                                  Convert
                                </Button>
                              </div>
                            ) : (
                              <Button size="xs" variant="outline">
                                <FileTextIcon className="size-3" />
                                Repair Order
                              </Button>
                            )}
                            <div className="flex items-center gap-1">
                              {item.kind === "appointment" && (
                                <Button
                                  size="icon-xs"
                                  variant="ghost"
                                  aria-label="Open map"
                                >
                                  <MapPinIcon className="size-3.5" />
                                </Button>
                              )}
                              <Button
                                size="icon-xs"
                                variant="ghost"
                                aria-label="Message on WhatsApp"
                              >
                                <MessageCircleIcon className="size-3.5 text-emerald-600" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </KanbanCard>
                    )}
                  </KanbanCards>
                </KanbanBoard>
              );
            }}
          </KanbanProvider>
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-auto p-4 sm:p-6">
          <div className="rounded-xl border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Ref</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Vehicle &amp; Reg</TableHead>
                  <TableHead>Stage</TableHead>
                  <TableHead className="text-right">Value</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="w-10 pr-4">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleItems.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="text-muted-foreground h-24 text-center"
                    >
                      No appointments or orders match your filters.
                    </TableCell>
                  </TableRow>
                )}
                {visibleItems.map((item) => {
                  const stage = getStage(item.column, config.stages);
                  return (
                    <TableRow key={item.id}>
                      <TableCell className="pl-4 font-medium tabular-nums">
                        {item.reference}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            item.kind === "order" ? "default" : "secondary"
                          }
                          className="text-[10px] uppercase"
                        >
                          {item.kind}
                        </Badge>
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
                            className={cn("size-2 rounded-full", stage.dot)}
                          />
                          {stage.name}
                        </span>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {item.value > 0 ? currency.format(item.value) : "—"}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-xs">
                        {item.dateLabel}
                      </TableCell>
                      <TableCell className="pr-4">
                        <ItemMenu
                          item={item}
                          stages={activeStages}
                          onMove={(target) => moveItem(item.id, target)}
                          onConvert={() => convertToOrder(item.id)}
                          onDuplicate={() => duplicateItem(item.id)}
                          onDelete={() => deleteItem(item.id)}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Board Configuration Dialog */}
      <Dialog open={configOpen} onOpenChange={setConfigOpen}>
        <DialogContent
          className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-2xl"
          initialFocus={false}
        >
          <DialogHeader>
            <DialogTitle>Configure Kanban Board</DialogTitle>
            <DialogDescription>
              Customize stages, card layout &amp; fields, and board behavior.
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="stages" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="stages">Stages</TabsTrigger>
              <TabsTrigger value="cards">Cards</TabsTrigger>
              <TabsTrigger value="board">Board</TabsTrigger>
            </TabsList>

            <TabsContent value="stages" className="space-y-4 pt-3">
              <div className="space-y-2">
                <p className="text-sm font-medium">Workflow Preset</p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    ["unified", "appointments", "orders"] as Exclude<
                      BoardPreset,
                      "custom"
                    >[]
                  ).map((preset) => (
                    <Button
                      key={preset}
                      size="sm"
                      variant={
                        config.preset === preset ? "default" : "outline"
                      }
                      onClick={() => applyPreset(preset)}
                      className="capitalize"
                    >
                      {preset}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Customize Stages ({config.visibleStages.length}/
                  {config.stages.length} visible)
                </p>
                <div className="max-h-64 space-y-1.5 overflow-y-auto rounded-lg border p-2.5">
                  {config.stages.map((stage, index) => (
                    <div
                      key={stage.id}
                      className="flex items-center gap-2 rounded-md border bg-muted/20 px-2.5 py-1.5"
                    >
                      <Checkbox
                        checked={config.visibleStages.includes(stage.id)}
                        onCheckedChange={(checked) =>
                          toggleStage(stage.id, checked === true)
                        }
                        aria-label={`Toggle ${stage.name} visibility`}
                      />

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            className="shrink-0"
                            aria-label={`Change color for ${stage.name}`}
                          >
                            <span
                              className={cn("size-3 rounded-full", stage.dot)}
                            />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-36">
                          {STAGE_COLORS.map((color) => (
                            <DropdownMenuItem
                              key={color.dot}
                              onSelect={() => recolorStage(stage.id, color.dot)}
                            >
                              <span
                                className={cn(
                                  "size-2.5 rounded-full",
                                  color.dot
                                )}
                              />
                              <span>{color.label}</span>
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>

                      <Input
                        value={stage.name}
                        onChange={(e) => renameStage(stage.id, e.target.value)}
                        className="h-7 flex-1 text-xs"
                        aria-label={`Stage name for ${stage.id}`}
                      />

                      {stage.mergedStages && stage.mergedStages.length > 1 && (
                        <Badge
                          variant="secondary"
                          className="h-5 shrink-0 px-1.5 text-[10px]"
                          title={stage.mergedStages.map((m) => m.name).join(" + ")}
                        >
                          Merged ({stage.mergedStages.length})
                        </Badge>
                      )}

                      <Badge
                        variant="outline"
                        className="h-5 shrink-0 px-1.5 text-[10px] uppercase"
                      >
                        {stage.group === "appointment" ? "Apt" : "Order"}
                      </Badge>

                      <div className="flex shrink-0 items-center gap-0.5">
                        {stage.mergedStages && stage.mergedStages.length > 1 && (
                          <Button
                            size="icon-xs"
                            variant="ghost"
                            onClick={() => unmergeStage(stage.id)}
                            aria-label={`Unmerge ${stage.name}`}
                            title="Unmerge stages"
                          >
                            <SplitIcon className="size-3" />
                          </Button>
                        )}
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          disabled={index === 0}
                          onClick={() => moveStageOrder(stage.id, -1)}
                          aria-label={`Move ${stage.name} up`}
                        >
                          <ArrowUpIcon className="size-3" />
                        </Button>
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          disabled={index === config.stages.length - 1}
                          onClick={() => moveStageOrder(stage.id, 1)}
                          aria-label={`Move ${stage.name} down`}
                        >
                          <ArrowDownIcon className="size-3" />
                        </Button>
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          disabled={config.stages.length <= 1}
                          onClick={() => deleteStage(stage.id)}
                          aria-label={`Delete ${stage.name}`}
                        >
                          <Trash2Icon className="text-muted-foreground size-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Custom Stage */}
                <div className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed p-2.5">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon-sm"
                        aria-label="Pick color for new stage"
                      >
                        <span
                          className={cn("size-3 rounded-full", newStageDot)}
                        />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-36">
                      {STAGE_COLORS.map((color) => (
                        <DropdownMenuItem
                          key={color.dot}
                          onSelect={() => setNewStageDot(color.dot)}
                        >
                          <span
                            className={cn("size-2.5 rounded-full", color.dot)}
                          />
                          <span>{color.label}</span>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <Input
                    value={newStageName}
                    onChange={(e) => setNewStageName(e.target.value)}
                    placeholder="New stage name (e.g. Quality Check)"
                    className="h-8 min-w-40 flex-1 text-xs"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCustomStage();
                      }
                    }}
                  />

                  <Select
                    value={newStageGroup}
                    onValueChange={(value: string | null) =>
                      value && setNewStageGroup(value as StageGroup)
                    }
                  >
                    <SelectTrigger size="sm" className="w-32">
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
                    disabled={!newStageName.trim()}
                    onClick={addCustomStage}
                  >
                    <PlusIcon className="size-3.5" />
                    Add stage
                  </Button>
                </div>

                {/* Merge Two Stages */}
                <div className="space-y-2 rounded-lg border p-2.5">
                  <p className="text-xs font-medium">Merge two stages</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <Select
                      value={mergeFirstId}
                      onValueChange={(value: string | null) =>
                        value && setMergeFirstId(value)
                      }
                    >
                      <SelectTrigger size="sm" className="w-36">
                        <SelectValue placeholder="First stage" />
                      </SelectTrigger>
                      <SelectContent>
                        {config.stages.map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            {s.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <span className="text-muted-foreground text-xs">+</span>

                    <Select
                      value={mergeSecondId}
                      onValueChange={(value: string | null) =>
                        value && setMergeSecondId(value)
                      }
                    >
                      <SelectTrigger size="sm" className="w-36">
                        <SelectValue placeholder="Second stage" />
                      </SelectTrigger>
                      <SelectContent>
                        {config.stages.map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            {s.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Input
                      value={mergeName}
                      onChange={(e) => setMergeName(e.target.value)}
                      placeholder="Combined name (optional)"
                      className="h-8 min-w-36 flex-1 text-xs"
                    />

                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={
                        !mergeFirstId ||
                        !mergeSecondId ||
                        mergeFirstId === mergeSecondId
                      }
                      onClick={mergeStages}
                    >
                      <MergeIcon className="size-3.5" />
                      Merge
                    </Button>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="cards" className="space-y-4 pt-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2 rounded-lg border p-3">
                  <p className="text-sm font-medium">Card density</p>
                  <ToggleGroup
                    type="single"
                    variant="outline"
                    size="sm"
                    spacing={0}
                    className="w-full"
                    value={config.cardDensity}
                    onValueChange={(value) =>
                      value &&
                      setConfig((c) => ({
                        ...c,
                        cardDensity: value as CardDensity,
                      }))
                    }
                  >
                    <ToggleGroupItem value="compact" className="flex-1">
                      Compact
                    </ToggleGroupItem>
                    <ToggleGroupItem value="comfortable" className="flex-1">
                      Default
                    </ToggleGroupItem>
                    <ToggleGroupItem value="detailed" className="flex-1">
                      Detailed
                    </ToggleGroupItem>
                  </ToggleGroup>
                </div>

                <div className="space-y-2 rounded-lg border p-3">
                  <p className="text-sm font-medium">Card color accent</p>
                  <ToggleGroup
                    type="single"
                    variant="outline"
                    size="sm"
                    spacing={0}
                    className="w-full"
                    value={config.cardAccent}
                    onValueChange={(value) =>
                      value &&
                      setConfig((c) => ({
                        ...c,
                        cardAccent: value as CardAccent,
                      }))
                    }
                  >
                    <ToggleGroupItem value="none" className="flex-1">
                      None
                    </ToggleGroupItem>
                    <ToggleGroupItem value="left" className="flex-1">
                      Left
                    </ToggleGroupItem>
                    <ToggleGroupItem value="top" className="flex-1">
                      Top
                    </ToggleGroupItem>
                  </ToggleGroup>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Visible Card Fields
                </p>
                <div className="grid gap-2 rounded-lg border p-3 sm:grid-cols-3">
                  {(Object.keys(FIELD_LABELS) as CardFieldKey[]).map((key) => (
                    <label
                      key={key}
                      className="flex cursor-pointer items-center gap-2 text-sm"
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
              </div>
            </TabsContent>

            <TabsContent value="board" className="space-y-3 pt-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium">Auto-convert on drop</p>
                    <p className="text-muted-foreground text-xs">
                      Promote appointments to orders when moved to an order
                      stage.
                    </p>
                  </div>
                  <Switch
                    checked={config.autoConvertOnOrderDrop}
                    onCheckedChange={(checked) =>
                      setConfig((c) => ({
                        ...c,
                        autoConvertOnOrderDrop: checked,
                      }))
                    }
                  />
                </div>

                <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium">Hide empty columns</p>
                    <p className="text-muted-foreground text-xs">
                      Only display stages that have matching items.
                    </p>
                  </div>
                  <Switch
                    checked={config.hideEmptyColumns}
                    onCheckedChange={(checked) =>
                      setConfig((c) => ({
                        ...c,
                        hideEmptyColumns: checked,
                      }))
                    }
                  />
                </div>

                <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium">Show column totals</p>
                    <p className="text-muted-foreground text-xs">
                      Display total dollar value in each stage header.
                    </p>
                  </div>
                  <Switch
                    checked={config.showColumnTotals}
                    onCheckedChange={(checked) =>
                      setConfig((c) => ({
                        ...c,
                        showColumnTotals: checked,
                      }))
                    }
                  />
                </div>

                <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium">Show stage type badge</p>
                    <p className="text-muted-foreground text-xs">
                      Show Apt / Order pill next to each column title.
                    </p>
                  </div>
                  <Switch
                    checked={config.showStageTypeBadge}
                    onCheckedChange={(checked) =>
                      setConfig((c) => ({
                        ...c,
                        showStageTypeBadge: checked,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2 rounded-lg border p-3">
                  <p className="text-sm font-medium">Column width</p>
                  <ToggleGroup
                    type="single"
                    variant="outline"
                    size="sm"
                    spacing={0}
                    className="w-full"
                    value={config.columnSize}
                    onValueChange={(value) =>
                      value &&
                      setConfig((c) => ({
                        ...c,
                        columnSize: value as ColumnSize,
                      }))
                    }
                  >
                    <ToggleGroupItem value="compact" className="flex-1">
                      Compact
                    </ToggleGroupItem>
                    <ToggleGroupItem value="default" className="flex-1">
                      Default
                    </ToggleGroupItem>
                    <ToggleGroupItem value="wide" className="flex-1">
                      Wide
                    </ToggleGroupItem>
                  </ToggleGroup>
                </div>

                <div className="space-y-2 rounded-lg border p-3">
                  <p className="text-sm font-medium">Default card sort</p>
                  <Select
                    value={config.defaultSort}
                    onValueChange={(value: string | null) =>
                      value &&
                      setConfig((c) => ({
                        ...c,
                        defaultSort: value as DefaultSort,
                      }))
                    }
                  >
                    <SelectTrigger size="sm" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manual">Manual (drag order)</SelectItem>
                      <SelectItem value="value-desc">
                        Highest value first
                      </SelectItem>
                      <SelectItem value="date-asc">
                        Earliest date first
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">Column WIP limit</p>
                  <p className="text-muted-foreground text-xs">
                    Highlight columns exceeding this item count (0 = unlimited).
                  </p>
                </div>
                <Select
                  value={String(config.wipLimit)}
                  onValueChange={(value: string | null) =>
                    value !== null &&
                    setConfig((c) => ({ ...c, wipLimit: Number(value) }))
                  }
                >
                  <SelectTrigger size="sm" className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Unlimited</SelectItem>
                    <SelectItem value="2">2 items</SelectItem>
                    <SelectItem value="3">3 items</SelectItem>
                    <SelectItem value="4">4 items</SelectItem>
                    <SelectItem value="5">5 items</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter className="sm:justify-between">
            <Button variant="ghost" size="sm" onClick={resetConfig}>
              <RotateCcwIcon className="size-3.5" />
              Reset defaults
            </Button>
            <DialogClose asChild>
              <Button>Done</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Appointment / Order Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent
          className="max-h-[calc(100svh-2rem)] overflow-y-auto"
          initialFocus={false}
        >
          <DialogHeader>
            <DialogTitle>
              {draft.kind === "appointment"
                ? "Book Appointment"
                : "New Repair Order"}
            </DialogTitle>
            <DialogDescription>
              Add a new appointment or repair order directly into the pipeline.
            </DialogDescription>
          </DialogHeader>
          <form
            id="kanban-4-create-form"
            onSubmit={(e) => {
              e.preventDefault();
              saveDraft();
            }}
          >
            <FieldGroup>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="k4-kind">Type</FieldLabel>
                  <Select
                    value={draft.kind}
                    onValueChange={(value: string | null) => {
                      if (!value) return;
                      const kind = value as ItemKind;
                      setDraft((d) => ({
                        ...d,
                        kind,
                        column: kind === "appointment" ? "requested" : "open",
                      }));
                    }}
                  >
                    <SelectTrigger id="k4-kind" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="appointment">Appointment</SelectItem>
                      <SelectItem value="order">Repair Order</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel htmlFor="k4-stage">Stage</FieldLabel>
                  <Select
                    value={draft.column}
                    onValueChange={(column: string | null) =>
                      column && setDraft((d) => ({ ...d, column }))
                    }
                  >
                    <SelectTrigger id="k4-stage" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {activeStages.map((stage) => (
                        <SelectItem key={stage.id} value={stage.id}>
                          {stage.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="k4-customer">Customer name</FieldLabel>
                  <Input
                    id="k4-customer"
                    placeholder="e.g. Ganesh"
                    value={draft.customerName}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, customerName: e.target.value }))
                    }
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="k4-phone">Mobile number</FieldLabel>
                  <Input
                    id="k4-phone"
                    placeholder="e.g. 6165765757"
                    value={draft.phone}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, phone: e.target.value }))
                    }
                  />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="k4-vehicle">Vehicle</FieldLabel>
                  <Input
                    id="k4-vehicle"
                    placeholder="e.g. Audi 80 90 PETROL"
                    value={draft.vehicle}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, vehicle: e.target.value }))
                    }
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="k4-reg">Registration</FieldLabel>
                  <Input
                    id="k4-reg"
                    placeholder="e.g. FRE5T546"
                    value={draft.registration}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, registration: e.target.value }))
                    }
                  />
                </Field>
              </div>

              {draft.kind === "order" && (
                <Field>
                  <FieldLabel htmlFor="k4-value">Estimated value</FieldLabel>
                  <InputGroup>
                    <InputGroupAddon>
                      <InputGroupText>$</InputGroupText>
                    </InputGroupAddon>
                    <InputGroupInput
                      id="k4-value"
                      inputMode="decimal"
                      value={draft.value}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          value: e.target.value.replace(/[^0-9.]/g, ""),
                        }))
                      }
                    />
                  </InputGroup>
                </Field>
              )}

              <Field>
                <FieldLabel htmlFor="k4-date">
                  {draft.kind === "order"
                    ? "Estimated delivery date"
                    : "Appointment slot"}
                </FieldLabel>
                <Input
                  id="k4-date"
                  value={draft.dateLabel}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, dateLabel: e.target.value }))
                  }
                />
              </Field>
            </FieldGroup>
          </form>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              type="submit"
              form="kanban-4-create-form"
              disabled={!draft.customerName.trim() || !draft.vehicle.trim()}
            >
              {draft.kind === "appointment"
                ? "Book Appointment"
                : "Create Order"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
