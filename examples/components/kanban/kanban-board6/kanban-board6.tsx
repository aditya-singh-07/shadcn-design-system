"use client";

import { useMemo, useState, type SyntheticEvent } from "react";
import {
  ActivityIcon,
  AlertTriangleIcon,
  BanknoteIcon,
  CheckCircle2Icon,
  ClipboardCheckIcon,
  CreditCardIcon,
  DownloadIcon,
  FileTextIcon,
  HeartPulseIcon,
  HourglassIcon,
  ListFilterIcon,
  MessageCircleIcon,
  MoreHorizontalIcon,
  PieChartIcon,
  PlayIcon,
  PlusIcon,
  ReceiptIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  SearchIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  SlidersHorizontalIcon,
  StickyNoteIcon,
  TagIcon,
  Trash2Icon,
  UserPlusIcon,
  WalletIcon,
  XIcon,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import {
  KanbanBoard,
  KanbanCard,
  KanbanCards,
  KanbanProvider,
} from "@/components/ui/kanban";
import { Avatar, AvatarFallback, AvatarGroup } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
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
import { Textarea } from "@/components/ui/textarea";

import {
  INITIAL_JOB_ORDERS,
  STAGES,
  TECHNICIANS,
  type ActivityEntry,
  type CardTag,
  type CustomerTier,
  type FuelType,
  type HealthRating,
  type Healthcard,
  type JobOrderItem,
  type StageId,
} from "./data";

function stopDrag(e: SyntheticEvent) {
  e.stopPropagation();
}

function formatPeso(amount: number) {
  return `₱${amount.toLocaleString("en-PH")}`;
}

function getTagIcon(icon?: CardTag["icon"]) {
  switch (icon) {
    case "inspection":
      return <ClipboardCheckIcon className="size-3 shrink-0" />;
    case "insurance":
      return <ShieldCheckIcon className="size-3 shrink-0" />;
    case "repeat":
      return <RotateCcwIcon className="size-3 shrink-0" />;
    case "counter_sale":
      return <ShoppingBagIcon className="size-3 shrink-0" />;
    case "credit":
      return <CreditCardIcon className="size-3 shrink-0" />;
    case "road_test":
    case "priority":
    case "warranty":
    default:
      return <TagIcon className="size-3 shrink-0" />;
  }
}

function TaskProgressPill({ done, total }: { done: number; total: number }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="flex items-center gap-2 rounded-[6px] bg-[#f1f3f6] px-2 py-1 dark:bg-muted/50">
      <div className="h-1 flex-1 overflow-hidden rounded-full bg-[#e4e7ec] dark:bg-muted">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-300",
            pct === 100 ? "bg-[#12926f]" : "bg-[#e8952f]"
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="shrink-0 text-[11px] font-medium text-[#6b7183] tabular-nums dark:text-muted-foreground">
        {done}/{total} Done
      </span>
    </div>
  );
}

function StatusPill({ item }: { item: JobOrderItem }) {
  if (item.statusTone === "late") {
    return (
      <span className="inline-flex h-5 items-center gap-1 rounded-full bg-[#fdecec] px-2 text-[11px] font-medium text-[#d83e3a] dark:bg-destructive/15 dark:text-destructive">
        <AlertTriangleIcon className="size-3 shrink-0" />
        {item.statusText}
      </span>
    );
  }

  if (item.statusTone === "waiting") {
    return (
      <span className="inline-flex h-5 items-center gap-1 rounded-full bg-[#fff4e2] px-2 text-[11px] font-medium text-[#b26a0c] dark:bg-amber-500/15 dark:text-amber-400">
        <HourglassIcon className="size-3 shrink-0" />
        {item.statusText}
      </span>
    );
  }

  if (item.statusTone === "invoiced") {
    const isOverdue = item.statusText.includes("d");
    return (
      <span
        className={cn(
          "inline-flex h-5 items-center gap-1 rounded-full px-2 text-[11px] font-medium",
          isOverdue
            ? "bg-[#fdecec] text-[#d83e3a] dark:bg-destructive/15 dark:text-destructive"
            : "bg-[#f1f3f6] text-[#6b7183] dark:bg-muted dark:text-muted-foreground"
        )}
      >
        <FileTextIcon className="size-3 shrink-0" />
        {item.statusText}
      </span>
    );
  }

  return (
    <span className="inline-flex h-5 items-center rounded-full bg-[#e3f4ef] px-2 text-[11px] font-medium text-[#12926f] dark:bg-emerald-500/15 dark:text-emerald-400">
      {item.statusText}
    </span>
  );
}

function CustomerTierBadge({ tier }: { tier?: CustomerTier }) {
  if (!tier) return null;
  const styles: Record<CustomerTier, string> = {
    VIP: "bg-[#fff4e2] text-[#b26a0c] dark:bg-amber-500/15 dark:text-amber-300",
    Premium: "bg-[#fff4e2] text-[#b26a0c] dark:bg-amber-500/15 dark:text-amber-300",
    Fleet: "bg-[#e9effc] text-[#3f6fd8] dark:bg-blue-500/15 dark:text-blue-300",
    Corporate: "bg-[#e8edfc] text-[#5075e3] dark:bg-indigo-500/15 dark:text-indigo-300",
  };
  return (
    <span
      className={cn(
        "inline-flex h-[18px] items-center rounded-[4px] px-1.5 text-[11px] font-medium",
        styles[tier]
      )}
    >
      {tier}
    </span>
  );
}

type FontSizeOption = "sm" | "md" | "lg" | "xl";

const FONT_SCALE: Record<FontSizeOption, number> = {
  sm: 0.9,
  md: 1,
  lg: 1.1,
  xl: 1.2,
};

type BoardPreferences = {
  showTags: boolean;
  showTaskProgress: boolean;
  showCreatedFooter: boolean;
  compactCards: boolean;
  fontSize: FontSizeOption;
};

export default function KanbanBoard6() {
  const [items, setItems] = useState<JobOrderItem[]>(INITIAL_JOB_ORDERS);
  const [updatedMinutesAgo, setUpdatedMinutesAgo] = useState(172);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [fuelFilter, setFuelFilter] = useState<FuelType | "all">("all");
  const [lateOnly, setLateOnly] = useState(false);

  // Preferences
  const [prefs, setPrefs] = useState<BoardPreferences>({
    showTags: true,
    showTaskProgress: true,
    showCreatedFooter: true,
    compactCards: false,
    fontSize: "md",
  });

  // Modals / Sheets
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);

  // 3-dot Action Modal State
  type ActionModalType = "whatsapp" | "advance" | "healthcard" | "activity" | "note";
  const [actionModal, setActionModal] = useState<{
    type: ActionModalType;
    orderId: string;
  } | null>(null);
  const [waMessage, setWaMessage] = useState("");
  const [advanceAmount, setAdvanceAmount] = useState("1000");
  const [advanceMethod, setAdvanceMethod] = useState("Cash");
  const [noteText, setNoteText] = useState("");
  const [healthForm, setHealthForm] = useState<Healthcard>({
    brakes: "Good",
    tires: "Good",
    battery: "Good",
    fluids: "Good",
    remarks: "",
  });

  const actionOrder = useMemo(
    () => items.find((item) => item.id === actionModal?.orderId) ?? null,
    [items, actionModal]
  );

  // Add order form state
  const [newPlate, setNewPlate] = useState("");
  const [newVehicle, setNewVehicle] = useState("");
  const [newFuel, setNewFuel] = useState<FuelType>("Petrol");
  const [newCustomer, setNewCustomer] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newAmount, setNewAmount] = useState("2500");

  const selectedOrder = useMemo(
    () => items.find((item) => item.id === selectedOrderId) ?? null,
    [items, selectedOrderId]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (fuelFilter !== "all" && item.fuelType !== fuelFilter) return false;
      if (lateOnly && item.statusTone !== "late") return false;
      if (!q) return true;
      return (
        item.plate.toLowerCase().includes(q) ||
        item.vehicle.toLowerCase().includes(q) ||
        item.customerName.toLowerCase().includes(q) ||
        item.orderNumber.toLowerCase().includes(q) ||
        (item.invoiceNumber?.toLowerCase().includes(q) ?? false) ||
        (item.externalInvoiceId?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [items, searchQuery, fuelFilter, lateOnly]);

  const activeFilterCount =
    (searchQuery.trim() ? 1 : 0) + (fuelFilter !== "all" ? 1 : 0) + (lateOnly ? 1 : 0);

  const analytics = useMemo(() => {
    const byStage = STAGES.map((stage) => {
      const stageItems = items.filter((i) => i.column === stage.id);
      return {
        ...stage,
        count: stageItems.length,
        total: stageItems.reduce((sum, i) => sum + i.amount, 0),
        lateCount: stageItems.filter((i) => i.statusTone === "late").length,
      };
    });
    const totalOrders = items.length;
    const totalLate = items.filter((i) => i.statusTone === "late").length;
    const outstanding = byStage.find((s) => s.id === "payment_due")?.total ?? 0;
    const collected = byStage.find((s) => s.id === "completed")?.total ?? 0;
    return { byStage, totalOrders, totalLate, outstanding, collected };
  }, [items]);

  function moveItemToStage(itemId: string, nextStage: StageId) {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        if (nextStage === "ready") {
          return {
            ...item,
            column: nextStage,
            statusText: "Waiting 0m",
            statusTone: "waiting",
          };
        }
        if (nextStage === "payment_due") {
          const fallbackInv = `INV-${2043 + (Number(item.orderNumber.replace(/\D/g, "")) % 100)}`;
          return {
            ...item,
            column: nextStage,
            invoiceNumber: item.invoiceNumber ?? fallbackInv,
            statusText: "Invoiced now",
            statusTone: "invoiced",
          };
        }
        if (nextStage === "completed") {
          const fallbackInv = `INV-${2043 + (Number(item.orderNumber.replace(/\D/g, "")) % 100)}`;
          return {
            ...item,
            column: nextStage,
            invoiceNumber: item.invoiceNumber ?? fallbackInv,
            statusText: "Paid just now",
            statusTone: "paid",
          };
        }
        return { ...item, column: nextStage };
      })
    );
  }

  function toggleAssignee(itemId: string, techId: string) {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        const exists = item.assignees.includes(techId);
        return {
          ...item,
          assignees: exists
            ? item.assignees.filter((id) => id !== techId)
            : [...item.assignees, techId],
        };
      })
    );
  }

  function toggleTask(itemId: string, taskId: string) {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          tasks: item.tasks.map((t) =>
            t.id === taskId ? { ...t, done: !t.done } : t
          ),
        };
      })
    );
  }

  function deleteOrder(itemId: string) {
    setItems((prev) => prev.filter((item) => item.id !== itemId));
    if (selectedOrderId === itemId) setSelectedOrderId(null);
  }

  function appendActivity(itemId: string, action: string, actor = "Ben Torres") {
    const entry: ActivityEntry = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      action,
      actor,
      time: "just now",
    };
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, activityLog: [entry, ...(item.activityLog ?? [])] }
          : item
      )
    );
  }

  function openActionModal(type: "whatsapp" | "advance" | "healthcard" | "activity" | "note", item: JobOrderItem) {
    if (type === "whatsapp") {
      setWaMessage(
        `Hi ${item.customerName}, update on your ${item.vehicle} (${item.plate}, RO ${item.orderNumber}): current status is ${item.column.replace("_", " ").toUpperCase()}. Total estimate: ${formatPeso(item.amount)}.`
      );
    } else if (type === "advance") {
      setAdvanceAmount("1000");
      setAdvanceMethod("Cash");
    } else if (type === "healthcard") {
      setHealthForm(
        item.healthcard ?? {
          brakes: "Good",
          tires: "Good",
          battery: "Good",
          fluids: "Good",
          remarks: "",
        }
      );
    } else if (type === "note") {
      setNoteText("");
    }
    setActionModal({ type, orderId: item.id });
  }

  function handleDocumentDownload(docName: string, item: JobOrderItem) {
    toast.success(`Downloading ${docName}`, {
      description: `RO ${item.orderNumber} · ${item.plate}`,
    });
    appendActivity(item.id, `Downloaded ${docName}`);
  }

  function handleSaveAdvance(e: React.FormEvent) {
    e.preventDefault();
    if (!actionOrder) return;
    const amt = Math.max(0, Number(advanceAmount) || 0);
    if (amt <= 0) return;
    setItems((prev) =>
      prev.map((item) =>
        item.id === actionOrder.id
          ? {
              ...item,
              advancePaid: (item.advancePaid ?? 0) + amt,
            }
          : item
      )
    );
    appendActivity(
      actionOrder.id,
      `Recorded advance payment of ${formatPeso(amt)} via ${advanceMethod}`
    );
    toast.success(`Advance payment recorded`, {
      description: `${formatPeso(amt)} (${advanceMethod}) for ${actionOrder.plate}`,
    });
    setActionModal(null);
  }

  function handleSaveHealthcard(e: React.FormEvent) {
    e.preventDefault();
    if (!actionOrder) return;
    setItems((prev) =>
      prev.map((item) =>
        item.id === actionOrder.id ? { ...item, healthcard: healthForm } : item
      )
    );
    appendActivity(actionOrder.id, "Updated vehicle healthcard inspection");
    toast.success("Healthcard saved", {
      description: `${actionOrder.vehicle} (${actionOrder.plate})`,
    });
    setActionModal(null);
  }

  function handleSaveNote(e: React.FormEvent) {
    e.preventDefault();
    if (!actionOrder || !noteText.trim()) return;
    const text = noteText.trim();
    setItems((prev) =>
      prev.map((item) =>
        item.id === actionOrder.id
          ? {
              ...item,
              notes: [
                {
                  id: `note-${Date.now()}`,
                  text,
                  author: "Ben Torres",
                  time: "just now",
                },
                ...(item.notes ?? []),
              ],
            }
          : item
      )
    );
    appendActivity(actionOrder.id, `Added note: "${text}"`);
    toast.success("Note added", {
      description: `RO ${actionOrder.orderNumber} · ${actionOrder.plate}`,
    });
    setActionModal(null);
  }

  function handleCreateOrder(e: React.FormEvent) {
    e.preventDefault();
    const plate = newPlate.trim().toUpperCase() || "NEW 1000";
    const vehicle = newVehicle.trim() || "Toyota Vios";
    const customerName = newCustomer.trim() || "Walk-in Customer";
    const phone = newPhone.trim() || "917 000 0000";
    const amount = Math.max(0, Number(newAmount) || 0);
    const nextNum = 1047 + items.length;

    const created: JobOrderItem = {
      id: `job-${Date.now()}`,
      column: "open",
      name: `${plate} - ${vehicle}`,
      plate,
      orderNumber: `#${nextNum}`,
      vehicle,
      fuelType: newFuel,
      customerName,
      phone,
      statusText: "Just Received",
      statusTone: "waiting",
      tags: [],
      tasks: [{ id: "t-1", title: "Initial vehicle check-in", done: false }],
      assignees: [],
      amount,
      createdAgo: "just now",
      createdBy: "Ben Torres",
    };

    setItems((prev) => [created, ...prev]);
    setNewPlate("");
    setNewVehicle("");
    setNewCustomer("");
    setNewPhone("");
    setNewAmount("2500");
    setAddDialogOpen(false);
  }

  function getStageSubtitle(stageId: StageId, stageItems: JobOrderItem[]) {
    if (stageId === "wip") {
      const lateCount = stageItems.filter((i) => i.statusTone === "late").length;
      if (lateCount > 0) {
        return (
          <span className="text-[11px] font-medium text-destructive">
            {lateCount} running late
          </span>
        );
      }
      return (
        <span className="text-[11px] text-muted-foreground">On schedule</span>
      );
    }
    if (stageId === "payment_due") {
      const total = stageItems.reduce((sum, i) => sum + i.amount, 0);
      return (
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {formatPeso(total)} outstanding
        </span>
      );
    }
    if (stageId === "completed") {
      const total = stageItems.reduce((sum, i) => sum + i.amount, 0);
      return (
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {formatPeso(total)} collected
        </span>
      );
    }
    const stageMeta = STAGES.find((s) => s.id === stageId);
    return (
      <span className="text-[11px] text-muted-foreground">
        {stageMeta?.subtitle ?? ""}
      </span>
    );
  }

  function renderStageActionButton(item: JobOrderItem) {
    switch (item.column) {
      case "open":
        return (
          <Button
            size="xs"
            variant="outline"
            className="h-7 gap-1 rounded-[6px] border-[#2c9085]/35 bg-[#eaf6f4] px-2.5 text-[11.5px] font-medium text-[#257c72] hover:bg-[#d3ece8] hover:text-[#257c72] focus-visible:ring-[3px] focus-visible:ring-[#2c9085]/20 dark:border-[#2c9085]/40 dark:bg-[#2c9085]/15 dark:text-[#4db6ac]"
            onPointerDown={stopDrag}
            onClick={(e) => {
              e.stopPropagation();
              moveItemToStage(item.id, "wip");
            }}
          >
            <PlayIcon className="size-3" />
            Start
          </Button>
        );
      case "wip":
        return (
          <Button
            size="xs"
            className="h-7 gap-1 rounded-[6px] bg-[#2c9085] px-2.5 text-[11.5px] font-medium text-white shadow-xs hover:bg-[#257c72] focus-visible:ring-[3px] focus-visible:ring-[#2c9085]/20"
            onPointerDown={stopDrag}
            onClick={(e) => {
              e.stopPropagation();
              moveItemToStage(item.id, "ready");
            }}
          >
            <CheckCircle2Icon className="size-3" />
            Mark Ready
          </Button>
        );
      case "ready":
        return (
          <Button
            size="xs"
            className="h-7 gap-1 rounded-[6px] bg-[#2c9085] px-2.5 text-[11.5px] font-medium text-white shadow-xs hover:bg-[#257c72] focus-visible:ring-[3px] focus-visible:ring-[#2c9085]/20"
            onPointerDown={stopDrag}
            onClick={(e) => {
              e.stopPropagation();
              moveItemToStage(item.id, "payment_due");
            }}
          >
            <BanknoteIcon className="size-3" />
            Invoice
          </Button>
        );
      case "payment_due":
        return (
          <Button
            size="xs"
            className="h-7 gap-1 rounded-[6px] bg-[#2c9085] px-2.5 text-[11.5px] font-medium text-white shadow-xs hover:bg-[#257c72] focus-visible:ring-[3px] focus-visible:ring-[#2c9085]/20"
            onPointerDown={stopDrag}
            onClick={(e) => {
              e.stopPropagation();
              moveItemToStage(item.id, "completed");
            }}
          >
            <CreditCardIcon className="size-3" />
            Collect
          </Button>
        );
      case "completed":
        return (
          <Button
            size="xs"
            variant="outline"
            className="h-7 gap-1 rounded-[6px] border-[#e4e7ec] bg-[#f5f6f8] px-2.5 text-[11.5px] font-medium text-[#3e4456] hover:bg-[#eaeaec] focus-visible:ring-[3px] focus-visible:ring-[#2c9085]/20 dark:border-border dark:bg-muted/40 dark:text-muted-foreground"
            onPointerDown={stopDrag}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedOrderId(item.id);
            }}
          >
            <ReceiptIcon className="size-3" />
            Receipt
          </Button>
        );
    }
  }

  return (
    <div className="flex h-full min-h-[560px] w-full flex-col gap-2.5 rounded-[14px] border border-[#e4e7ec] bg-[#f5f6f8] px-3 pt-2.5 pb-0 text-[#0d1324] dark:border-border/70 dark:bg-background dark:text-foreground">
      {/* Top Toolbar (44px compact row) */}
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2">
        {/* Left: Search, Filter Chips & New RO */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="relative w-48 sm:w-56">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-[#6b7183] dark:text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search plate, customer, RO..."
              className="h-8 rounded-[8px] border-[#e4e7ec] bg-white pl-8 pr-6 text-[12px] placeholder:text-[#9ba0ad] focus-visible:border-[#409a91] focus-visible:ring-[3px] focus-visible:ring-[#2c9085]/20 dark:border-border dark:bg-muted/40"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute top-1/2 right-2 -translate-y-1/2 text-[#6b7183] hover:text-[#0d1324] dark:text-muted-foreground"
                aria-label="Clear search"
              >
                <XIcon className="size-3.5" />
              </button>
            )}
          </div>

          <Button
            variant={lateOnly ? "destructive" : "outline"}
            size="xs"
            className={cn(
              "h-8 gap-1.5 rounded-[8px] px-2.5 text-[12px] font-medium focus-visible:ring-[3px] focus-visible:ring-[#2c9085]/20",
              !lateOnly &&
                "border-[#e4e7ec] bg-white text-[#3e4456] hover:bg-[#f1f3f6] dark:border-border dark:bg-card dark:text-muted-foreground"
            )}
            onClick={() => setLateOnly((v) => !v)}
          >
            <AlertTriangleIcon className="size-3.5 text-[#d83e3a]" />
            Running Late
            <span className="rounded-full bg-[#fdecec] px-1.5 py-0.5 text-[11px] font-semibold text-[#d83e3a] tabular-nums">
              {analytics.totalLate}
            </span>
          </Button>

          <Button
            size="xs"
            className="h-8 gap-1 rounded-[8px] bg-[#2c9085] px-2.5 text-[12px] font-medium text-white shadow-xs hover:bg-[#257c72] focus-visible:ring-[3px] focus-visible:ring-[#2c9085]/20"
            onClick={() => setAddDialogOpen(true)}
          >
            <PlusIcon className="size-3.5" />
            New RO
          </Button>

          {activeFilterCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2 text-[12px] text-[#6b7183] hover:text-[#0d1324]"
              onClick={() => {
                setSearchQuery("");
                setFuelFilter("all");
                setLateOnly(false);
              }}
            >
              Reset
            </Button>
          )}
        </div>

        {/* Right: Sync Status & Round 34px Controls */}
        <div className="flex items-center gap-1.5">
          <div className="mr-1 flex items-center gap-1 text-[12px] text-[#6b7183] dark:text-muted-foreground">
            <span className="hidden sm:inline">
              {updatedMinutesAgo === 0
                ? "Updated just now"
                : `Updated ${updatedMinutesAgo} min ago`}
            </span>
            <Button
              variant="ghost"
              size="icon-xs"
              className="text-[#6b7183] hover:text-[#0d1324] focus-visible:ring-[3px] focus-visible:ring-[#2c9085]/20"
              onClick={() => setUpdatedMinutesAgo(0)}
              aria-label="Refresh board"
              title="Refresh board"
            >
              <RefreshCwIcon className="size-3.5" />
            </Button>
          </div>

          {/* Filter Popover (round 34px) */}
          <Popover>
            <PopoverTrigger
              render={
                <Button
                  variant={fuelFilter !== "all" ? "secondary" : "outline"}
                  size="icon"
                  className="relative size-[34px] rounded-full border-[#e4e7ec] bg-white text-[#3e4456] hover:bg-[#f1f3f6] focus-visible:ring-[3px] focus-visible:ring-[#2c9085]/20 dark:border-border dark:bg-card dark:text-foreground"
                  aria-label="Filter jobs"
                />
              }
            >
              <ListFilterIcon className="size-4" />
              {fuelFilter !== "all" && (
                <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-[#2c9085]" />
              )}
            </PopoverTrigger>
            <PopoverContent align="end" className="w-64 p-3">
              <div className="space-y-3">
                <div className="text-xs font-semibold">Filter by Fuel Type</div>
                <Select
                  value={fuelFilter}
                  onValueChange={(v) => setFuelFilter(v as FuelType | "all")}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Fuel Types</SelectItem>
                    <SelectItem value="Petrol">Petrol</SelectItem>
                    <SelectItem value="Diesel">Diesel</SelectItem>
                    <SelectItem value="Hybrid">Hybrid</SelectItem>
                    <SelectItem value="EV">EV</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </PopoverContent>
          </Popover>

          {/* Customize Popover (round 34px) */}
          <Popover>
            <PopoverTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  className="size-[34px] rounded-full border-[#e4e7ec] bg-white text-[#3e4456] hover:bg-[#f1f3f6] focus-visible:ring-[3px] focus-visible:ring-[#2c9085]/20 dark:border-border dark:bg-card dark:text-foreground"
                  aria-label="Board display settings"
                />
              }
            >
              <SlidersHorizontalIcon className="size-4" />
            </PopoverTrigger>
            <PopoverContent align="end" className="w-64 p-3">
              <div className="space-y-3">
                <span className="text-xs font-semibold">Card Display</span>
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs">Show tags</span>
                    <Switch
                      checked={prefs.showTags}
                      onCheckedChange={(v) =>
                        setPrefs((p) => ({ ...p, showTags: v }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs">Show task progress</span>
                    <Switch
                      checked={prefs.showTaskProgress}
                      onCheckedChange={(v) =>
                        setPrefs((p) => ({ ...p, showTaskProgress: v }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs">Show created footer</span>
                    <Switch
                      checked={prefs.showCreatedFooter}
                      onCheckedChange={(v) =>
                        setPrefs((p) => ({ ...p, showCreatedFooter: v }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs">Compact cards</span>
                    <Switch
                      checked={prefs.compactCards}
                      onCheckedChange={(v) =>
                        setPrefs((p) => ({ ...p, compactCards: v }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between pt-0.5">
                    <span className="text-xs">Font size</span>
                    <div className="inline-flex rounded-md border border-border bg-muted/40 p-0.5">
                      {(
                        [
                          { id: "sm", label: "S" },
                          { id: "md", label: "M" },
                          { id: "lg", label: "L" },
                          { id: "xl", label: "XL" },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setPrefs((p) => ({ ...p, fontSize: opt.id }))
                          }
                          className={cn(
                            "rounded px-2 py-0.5 text-[11px] font-medium transition-colors",
                            prefs.fontSize === opt.id
                              ? "bg-background text-foreground shadow-xs"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          {/* Analytics Button (round 34px) */}
          <Button
            variant="outline"
            size="icon"
            className="size-[34px] rounded-full border-[#e4e7ec] bg-white text-[#3e4456] hover:bg-[#f1f3f6] focus-visible:ring-[3px] focus-visible:ring-[#2c9085]/20 dark:border-border dark:bg-card dark:text-foreground"
            aria-label="Workshop analytics"
            onClick={() => setAnalyticsOpen(true)}
          >
            <PieChartIcon className="size-4" />
          </Button>
        </div>
      </div>

      {/* Kanban Columns (styled horizontal scrollbar + rounded-top square-bottom columns) */}
      <div
        className="min-h-0 flex-1 overflow-x-auto pb-2 [&::-webkit-scrollbar]:h-3 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-2 [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-[#c1c6d0] [&::-webkit-scrollbar-thumb]:bg-clip-padding dark:[&::-webkit-scrollbar-thumb]:bg-muted-foreground/40"
        style={{ zoom: FONT_SCALE[prefs.fontSize] }}
      >
        <KanbanProvider
          columns={STAGES}
          data={filteredItems}
          onDataChange={(next) => setItems(next as JobOrderItem[])}
          className="min-w-max auto-cols-[19.5rem] gap-3"
        >
          {(stage) => {
            const stageItems = filteredItems.filter(
              (item) => item.column === stage.id
            );

            return (
              <KanbanBoard
                key={stage.id}
                id={stage.id}
                className="divide-y-0 rounded-t-[14px] rounded-b-none border border-b-0 border-[#e4e7ec] bg-[#eef0f3] shadow-none dark:border-border/60 dark:bg-muted/30"
              >
                {/* Column Header */}
                <div className="flex items-start justify-between px-3 pt-3 pb-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          "size-2 rounded-full ring-2 ring-white dark:ring-background",
                          stage.dotClass
                        )}
                      />
                      <h3 className="text-[13px] font-semibold tracking-tight text-[#0d1324] dark:text-foreground">
                        {stage.name}
                      </h3>
                      <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full border border-[#e4e7ec] bg-white px-1.5 text-[11px] font-semibold text-[#3e4456] tabular-nums dark:border-border dark:bg-background dark:text-muted-foreground">
                        {stageItems.length}
                      </span>
                    </div>
                    <div className="pl-3.5">
                      {getStageSubtitle(stage.id, stageItems)}
                    </div>
                  </div>

                  {stage.allowAdd && (
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      className="size-6 rounded-[6px] text-[#6b7183] hover:bg-white/70 hover:text-[#0d1324] focus-visible:ring-[3px] focus-visible:ring-[#2c9085]/20 dark:text-muted-foreground"
                      onClick={() => setAddDialogOpen(true)}
                      aria-label="New RO"
                      title="New RO"
                    >
                      <PlusIcon className="size-3.5" />
                    </Button>
                  )}
                </div>

                {/* Cards */}
                <KanbanCards<JobOrderItem>
                  id={stage.id}
                  className="gap-2 px-2.5 pb-3 pt-0.5"
                >
                  {(item) => {
                    const doneCount = item.tasks.filter((t) => t.done).length;
                    const totalTasks = item.tasks.length;

                    return (
                      <KanbanCard
                        key={item.id}
                        id={item.id}
                        name={item.name}
                        column={item.column}
                        className={cn(
                          "group rounded-[10px] border border-[#e4e7ec] bg-white text-[#0d1324] shadow-[0_1px_2px_rgba(13,19,36,0.06)] transition-all hover:border-[#d3d8df] hover:shadow-[0_2px_8px_rgba(13,19,36,0.08)] dark:border-border/70 dark:bg-card dark:text-card-foreground",
                          prefs.compactCards ? "p-2.5" : "p-3"
                        )}
                      >
                        <div
                          className="flex flex-col gap-1.5"
                          onClick={() => setSelectedOrderId(item.id)}
                        >
                          {/* Top Row: NumberPlate + Status Pill + Menu */}
                          <div className="flex items-center justify-between gap-1">
                            <div className="flex min-w-0 items-center gap-1.5">
                              <span className="inline-flex shrink-0 items-center rounded-[4px] border border-[#d3d8df] bg-white px-1.5 py-0.5 text-[12px] font-semibold tracking-[0.07em] text-[#15171d] dark:border-border dark:bg-muted/50 dark:text-foreground">
                                {item.plate}
                              </span>
                              <StatusPill item={item} />
                            </div>

                            <DropdownMenu>
                              <DropdownMenuTrigger
                                render={
                                  <Button
                                    variant="ghost"
                                    size="icon-xs"
                                    className="-mr-1 shrink-0 text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100"
                                    onPointerDown={stopDrag}
                                    onClick={(e) => e.stopPropagation()}
                                    aria-label={`Actions for ${item.plate}`}
                                  />
                                }
                              >
                                <MoreHorizontalIcon className="size-3.5" />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent
                                align="end"
                                className="w-64"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {(() => {
                                  const isInvoiced =
                                    item.column === "payment_due" ||
                                    item.column === "completed";
                                  const availableDocCount = isInvoiced ? 4 : 1;

                                  return (
                                    <>
                                      <DropdownMenuLabel className="font-mono text-[11px] font-medium text-muted-foreground">
                                        RO {item.orderNumber} · {item.plate}
                                      </DropdownMenuLabel>
                                      <DropdownMenuItem
                                        onClick={() =>
                                          openActionModal("whatsapp", item)
                                        }
                                      >
                                        <MessageCircleIcon className="size-4 text-emerald-600 dark:text-emerald-400" />
                                        <span>Message on WhatsApp</span>
                                      </DropdownMenuItem>

                                      <DropdownMenuSeparator />

                                      <DropdownMenuGroup>
                                        <DropdownMenuLabel>
                                          Documents
                                        </DropdownMenuLabel>
                                        <DropdownMenuItem
                                          onClick={() =>
                                            handleDocumentDownload(
                                              "All Documents",
                                              item
                                            )
                                          }
                                        >
                                          <DownloadIcon className="size-4 text-muted-foreground" />
                                          <span className="flex-1">
                                            Download All
                                          </span>
                                          <span className="text-[11px] text-muted-foreground tabular-nums">
                                            {availableDocCount}{" "}
                                            {availableDocCount === 1
                                              ? "file"
                                              : "files"}
                                          </span>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() =>
                                            handleDocumentDownload(
                                              "Repair Order",
                                              item
                                            )
                                          }
                                        >
                                          <FileTextIcon className="size-4 text-muted-foreground" />
                                          <span className="flex-1">
                                            Repair Order
                                          </span>
                                          <span className="text-[11px] text-muted-foreground tabular-nums">
                                            {item.orderNumber}
                                          </span>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          disabled={!isInvoiced}
                                          onClick={() =>
                                            handleDocumentDownload(
                                              "Invoice",
                                              item
                                            )
                                          }
                                        >
                                          <ReceiptIcon className="size-4 text-muted-foreground" />
                                          <span className="flex-1">
                                            Invoice
                                          </span>
                                          <span className="text-[11px] text-muted-foreground tabular-nums">
                                            {isInvoiced
                                              ? item.invoiceNumber ?? "Ready"
                                              : "After invoice"}
                                          </span>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          disabled={!isInvoiced}
                                          onClick={() =>
                                            handleDocumentDownload(
                                              "Insurance Invoice",
                                              item
                                            )
                                          }
                                        >
                                          <ShieldCheckIcon className="size-4 text-muted-foreground" />
                                          <span className="flex-1">
                                            Insurance Invoice
                                          </span>
                                          <span className="text-[11px] text-muted-foreground tabular-nums">
                                            {isInvoiced
                                              ? item.invoiceNumber ?? "Ready"
                                              : "After invoice"}
                                          </span>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          disabled={!isInvoiced}
                                          onClick={() =>
                                            handleDocumentDownload(
                                              "Warranty",
                                              item
                                            )
                                          }
                                        >
                                          <ClipboardCheckIcon className="size-4 text-muted-foreground" />
                                          <span className="flex-1">
                                            Warranty
                                          </span>
                                          <span className="text-[11px] text-muted-foreground tabular-nums">
                                            {isInvoiced
                                              ? item.invoiceNumber ?? "Ready"
                                              : "After invoice"}
                                          </span>
                                        </DropdownMenuItem>
                                      </DropdownMenuGroup>

                                      <DropdownMenuSeparator />

                                      <DropdownMenuGroup>
                                        <DropdownMenuLabel>
                                          Actions
                                        </DropdownMenuLabel>
                                        <DropdownMenuItem
                                          onClick={() =>
                                            openActionModal("advance", item)
                                          }
                                        >
                                          <WalletIcon className="size-4 text-muted-foreground" />
                                          <span className="flex-1">
                                            Add Advance Payment
                                          </span>
                                          {(item.advancePaid ?? 0) > 0 && (
                                            <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 tabular-nums">
                                              {formatPeso(item.advancePaid!)}
                                            </span>
                                          )}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() =>
                                            openActionModal("healthcard", item)
                                          }
                                        >
                                          <HeartPulseIcon className="size-4 text-muted-foreground" />
                                          <span>Create/Edit Healthcard</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() =>
                                            openActionModal("activity", item)
                                          }
                                        >
                                          <ActivityIcon className="size-4 text-muted-foreground" />
                                          <span>Activity Log</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() =>
                                            openActionModal("note", item)
                                          }
                                        >
                                          <StickyNoteIcon className="size-4 text-muted-foreground" />
                                          <span className="flex-1">
                                            Add Note
                                          </span>
                                          {(item.notes?.length ?? 0) > 0 && (
                                            <span className="text-[11px] text-muted-foreground tabular-nums">
                                              {item.notes!.length}
                                            </span>
                                          )}
                                        </DropdownMenuItem>
                                      </DropdownMenuGroup>

                                      <DropdownMenuSeparator />

                                      <DropdownMenuSub>
                                        <DropdownMenuSubTrigger>
                                          Move to stage
                                        </DropdownMenuSubTrigger>
                                        <DropdownMenuSubContent>
                                          {STAGES.map((target) => (
                                            <DropdownMenuItem
                                              key={target.id}
                                              disabled={
                                                target.id === item.column
                                              }
                                              onClick={() =>
                                                moveItemToStage(
                                                  item.id,
                                                  target.id
                                                )
                                              }
                                            >
                                              <span
                                                className={cn(
                                                  "mr-2 size-2 rounded-full",
                                                  target.dotClass
                                                )}
                                              />
                                              {target.name}
                                            </DropdownMenuItem>
                                          ))}
                                        </DropdownMenuSubContent>
                                      </DropdownMenuSub>
                                      <DropdownMenuSub>
                                        <DropdownMenuSubTrigger>
                                          Assign technician
                                        </DropdownMenuSubTrigger>
                                        <DropdownMenuSubContent>
                                          {Object.values(TECHNICIANS).map(
                                            (tech) => {
                                              const assigned =
                                                item.assignees.includes(
                                                  tech.id
                                                );
                                              return (
                                                <DropdownMenuItem
                                                  key={tech.id}
                                                  onClick={() =>
                                                    toggleAssignee(
                                                      item.id,
                                                      tech.id
                                                    )
                                                  }
                                                >
                                                  <span className="flex-1">
                                                    {tech.name}
                                                  </span>
                                                  {assigned && (
                                                    <CheckCircle2Icon className="size-3.5 text-primary" />
                                                  )}
                                                </DropdownMenuItem>
                                              );
                                            }
                                          )}
                                        </DropdownMenuSubContent>
                                      </DropdownMenuSub>
                                      <DropdownMenuItem
                                        className="text-destructive focus:text-destructive"
                                        onClick={() => deleteOrder(item.id)}
                                      >
                                        <Trash2Icon className="mr-2 size-3.5" />
                                        Delete job
                                      </DropdownMenuItem>
                                    </>
                                  );
                                })()}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>

                          {/* Vehicle & Customer */}
                          <div className="space-y-0.5">
                            <div className="flex items-center justify-between gap-1.5">
                              <div className="flex min-w-0 items-center gap-1.5">
                                <span className="truncate text-[13px] font-medium tracking-tight text-[#0d1324] dark:text-foreground">
                                  {item.vehicle}
                                </span>
                                <span className="shrink-0 rounded-[4px] bg-[#f1f3f6] px-1.5 py-0.5 text-[11px] font-medium text-[#6b7183] dark:bg-muted dark:text-muted-foreground">
                                  {item.fuelType}
                                </span>
                              </div>
                              <span className="shrink-0 text-[11px] font-medium text-[#6b7183] tabular-nums dark:text-muted-foreground">
                                {item.orderNumber}
                              </span>
                            </div>

                            {(item.column === "payment_due" ||
                              item.column === "completed") &&
                              (item.invoiceNumber || item.externalInvoiceId) && (
                                <div className="flex flex-wrap items-center gap-1 pt-0.5 text-[11px]">
                                  {item.invoiceNumber && (
                                    <span className="inline-flex h-[18px] items-center rounded-[4px] bg-[#f1f3f6] px-1.5 font-medium text-[#3e4456] tabular-nums dark:bg-muted dark:text-foreground/85">
                                      {item.invoiceNumber}
                                    </span>
                                  )}
                                  {item.externalInvoiceId && (
                                    <span className="inline-flex h-[18px] items-center rounded-[4px] border border-[#e4e7ec] bg-white px-1.5 font-medium text-[#6b7183] tabular-nums dark:border-border dark:bg-card dark:text-muted-foreground">
                                      Ext: {item.externalInvoiceId}
                                    </span>
                                  )}
                                </div>
                              )}

                            <div className="flex items-center gap-1 text-[12px] text-[#6b7183] dark:text-muted-foreground">
                              <span className="truncate font-medium text-[#3e4456] dark:text-foreground/85">
                                {item.customerName}
                              </span>
                              <CustomerTierBadge tier={item.customerTier} />
                              <span className="text-[#9ba0ad]">·</span>
                              <span className="shrink-0 tabular-nums">{item.phone}</span>
                            </div>

                            {item.billTo && (
                              <div className="flex items-center gap-1 text-[11px] text-[#6b7183] dark:text-muted-foreground">
                                <ReceiptIcon className="size-3 shrink-0" />
                                <span className="truncate">
                                  Billed to{" "}
                                  <span className="font-medium text-[#3e4456] dark:text-foreground/85">
                                    {item.billTo.name}
                                  </span>
                                </span>
                                <CustomerTierBadge tier={item.billTo.tier} />
                              </div>
                            )}
                          </div>

                          {/* Tags */}
                          {prefs.showTags && item.tags.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1">
                              {item.tags.map((tag) => (
                                <Badge
                                  key={tag.label}
                                  variant="outline"
                                  className={cn(
                                    "h-5 gap-1 rounded-[4px] px-1.5 text-[11px] font-medium",
                                    tag.tone === "warning" &&
                                      "border-[#e8952f]/30 bg-[#fff4e2] text-[#b26a0c] dark:bg-amber-500/15 dark:text-amber-300",
                                    tag.tone === "info" &&
                                      "border-[#3f6fd8]/30 bg-[#e9effc] text-[#3f6fd8] dark:bg-blue-500/15 dark:text-blue-300",
                                    tag.tone === "neutral" &&
                                      "border-[#e4e7ec] bg-[#f1f3f6] text-[#3e4456] dark:border-border/70 dark:bg-muted/40 dark:text-muted-foreground"
                                  )}
                                >
                                  {getTagIcon(tag.icon)}
                                  {tag.label}
                                </Badge>
                              ))}
                            </div>
                          )}

                          {/* Task Progress */}
                          {prefs.showTaskProgress &&
                            item.column === "wip" &&
                            totalTasks > 0 && (
                              <TaskProgressPill
                                done={doneCount}
                                total={totalTasks}
                              />
                            )}

                          {/* Assignees + Amount + Action */}
                          <div className="flex items-center justify-between gap-1.5 pt-0.5">
                            <div className="flex items-center gap-1.5">
                              {item.assignees.length > 0 ? (
                                <AvatarGroup>
                                  {item.assignees.map((techId) => {
                                    const tech = TECHNICIANS[techId];
                                    if (!tech) return null;
                                    return (
                                      <Avatar
                                        key={tech.id}
                                        size="sm"
                                        className="size-5"
                                        title={tech.name}
                                      >
                                        <AvatarFallback
                                          className={cn(
                                            "text-[9px] font-semibold",
                                            tech.colorClass
                                          )}
                                        >
                                          {tech.initials}
                                        </AvatarFallback>
                                      </Avatar>
                                    );
                                  })}
                                </AvatarGroup>
                              ) : (
                                <span
                                  className="inline-flex size-5 items-center justify-center rounded-full border border-dashed border-muted-foreground/35 text-muted-foreground/70"
                                  title="Unassigned"
                                >
                                  <UserPlusIcon className="size-2.5" />
                                </span>
                              )}

                              {(() => {
                                const paid = item.advancePaid ?? 0;
                                const isPartial =
                                  item.column !== "completed" &&
                                  paid > 0 &&
                                  paid < item.amount;
                                const due = Math.max(0, item.amount - paid);

                                return (
                                  <div className="flex flex-col leading-tight">
                                    <div className="flex items-center gap-1">
                                      <span className="text-[13.5px] font-semibold text-[#0d1324] tabular-nums dark:text-foreground">
                                        {formatPeso(item.amount)}
                                      </span>
                                      {item.isCredit && (
                                        <span className="inline-flex h-[18px] items-center rounded-[4px] bg-[#fff4e2] px-1.5 text-[11px] font-medium text-[#b26a0c] dark:bg-amber-500/15 dark:text-amber-300">
                                          Credit
                                        </span>
                                      )}
                                    </div>
                                    {isPartial && (
                                      <span className="text-[11px] text-[#6b7183] tabular-nums dark:text-muted-foreground">
                                        {formatPeso(paid)} paid ·{" "}
                                        <span className="font-medium text-[#b26a0c] dark:text-amber-400">
                                          {formatPeso(due)} due
                                        </span>
                                      </span>
                                    )}
                                  </div>
                                );
                              })()}
                            </div>

                            {renderStageActionButton(item)}
                          </div>

                          {/* Footer */}
                          {prefs.showCreatedFooter && (
                            <div className="flex items-center justify-between border-t border-[#e4e7ec]/70 pt-1.5 text-[11px] text-[#6b7183] dark:border-border/40 dark:text-muted-foreground/80">
                              <span className="truncate">
                                Created {item.createdAgo} by {item.createdBy}
                              </span>
                            </div>
                          )}
                        </div>
                      </KanbanCard>
                    );
                  }}
                </KanbanCards>
              </KanbanBoard>
            );
          }}
        </KanbanProvider>
      </div>

      {/* Job Order Detail Sheet */}
      <Sheet
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => {
          if (!open) setSelectedOrderId(null);
        }}
      >
        <SheetContent className="overflow-y-auto sm:max-w-md">
          {selectedOrder && (
            <>
              <SheetHeader>
                <div className="flex items-center gap-2">
                  <span className="rounded-md border border-border bg-muted/50 px-2 py-0.5 font-mono text-sm font-bold">
                    {selectedOrder.plate}
                  </span>
                  <StatusPill item={selectedOrder} />
                </div>
                <SheetTitle className="text-base">
                  {selectedOrder.vehicle} ({selectedOrder.fuelType})
                </SheetTitle>
                <SheetDescription>
                  Order {selectedOrder.orderNumber} · {selectedOrder.customerName} ·{" "}
                  {selectedOrder.phone}
                </SheetDescription>
              </SheetHeader>

              <div className="mt-5 space-y-5 px-4 pb-6">
                <div className="flex items-center justify-between rounded-xl border border-border bg-muted/30 p-3.5">
                  <div>
                    <div className="text-xs text-muted-foreground">
                      Total Amount
                    </div>
                    <div className="text-lg font-bold tabular-nums">
                      {formatPeso(selectedOrder.amount)}
                    </div>
                  </div>
                  <Select
                    value={selectedOrder.column}
                    onValueChange={(val) =>
                      moveItemToStage(selectedOrder.id, val as StageId)
                    }
                  >
                    <SelectTrigger className="h-8 w-36 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STAGES.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Technicians */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-foreground">
                    Assigned Technicians
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.values(TECHNICIANS).map((tech) => {
                      const active = selectedOrder.assignees.includes(tech.id);
                      return (
                        <Button
                          key={tech.id}
                          size="xs"
                          variant={active ? "default" : "outline"}
                          onClick={() =>
                            toggleAssignee(selectedOrder.id, tech.id)
                          }
                        >
                          {tech.initials} · {tech.name}
                        </Button>
                      );
                    })}
                  </div>
                </div>

                {/* Checklist Tasks */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-foreground">
                    Service Checklist (
                    {selectedOrder.tasks.filter((t) => t.done).length} of{" "}
                    {selectedOrder.tasks.length} Done)
                  </div>
                  <div className="space-y-2 rounded-xl border border-border p-3">
                    {selectedOrder.tasks.map((task) => (
                      <label
                        key={task.id}
                        className="flex cursor-pointer items-center gap-2.5 text-sm"
                      >
                        <Checkbox
                          checked={task.done}
                          onCheckedChange={() =>
                            toggleTask(selectedOrder.id, task.id)
                          }
                        />
                        <span
                          className={cn(
                            task.done && "text-muted-foreground line-through"
                          )}
                        >
                          {task.title}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="text-xs text-muted-foreground">
                  Created {selectedOrder.createdAgo} by{" "}
                  {selectedOrder.createdBy}
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Add New Job Order Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>New RO</DialogTitle>
            <DialogDescription>
              Create a new repair order in the Open column.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateOrder} className="space-y-3">
            <FieldGroup className="gap-3">
              <div className="grid grid-cols-2 gap-3">
                <Field>
                  <FieldLabel>Plate Number</FieldLabel>
                  <Input
                    value={newPlate}
                    onChange={(e) => setNewPlate(e.target.value)}
                    placeholder="e.g. ABC 1234"
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel>Fuel Type</FieldLabel>
                  <Select
                    value={newFuel}
                    onValueChange={(v) => setNewFuel(v as FuelType)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Petrol">Petrol</SelectItem>
                      <SelectItem value="Diesel">Diesel</SelectItem>
                      <SelectItem value="Hybrid">Hybrid</SelectItem>
                      <SelectItem value="EV">EV</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              </div>
              <Field>
                <FieldLabel>Vehicle Model</FieldLabel>
                <Input
                  value={newVehicle}
                  onChange={(e) => setNewVehicle(e.target.value)}
                  placeholder="e.g. Toyota Vios"
                  required
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field>
                  <FieldLabel>Customer Name</FieldLabel>
                  <Input
                    value={newCustomer}
                    onChange={(e) => setNewCustomer(e.target.value)}
                    placeholder="e.g. Juan Dela Cruz"
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel>Phone</FieldLabel>
                  <Input
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="917 555 0142"
                  />
                </Field>
              </div>
              <Field>
                <FieldLabel>Estimated Amount (₱)</FieldLabel>
                <Input
                  type="number"
                  min={0}
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                />
              </Field>
            </FieldGroup>
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Add to Open</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Analytics Dialog */}
      <Dialog open={analyticsOpen} onOpenChange={setAnalyticsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Workshop Summary</DialogTitle>
            <DialogDescription>
              Live snapshot across all 5 service bay stages.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border p-3">
              <div className="text-xs text-muted-foreground">Active Jobs</div>
              <div className="text-xl font-bold tabular-nums">
                {analytics.totalOrders}
              </div>
            </div>
            <div className="rounded-xl border border-border p-3">
              <div className="text-xs text-muted-foreground">Running Late</div>
              <div className="text-xl font-bold text-destructive tabular-nums">
                {analytics.totalLate}
              </div>
            </div>
            <div className="rounded-xl border border-border p-3">
              <div className="text-xs text-muted-foreground">Outstanding</div>
              <div className="text-xl font-bold tabular-nums">
                {formatPeso(analytics.outstanding)}
              </div>
            </div>
            <div className="rounded-xl border border-border p-3">
              <div className="text-xs text-muted-foreground">Collected</div>
              <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {formatPeso(analytics.collected)}
              </div>
            </div>
          </div>
          <div className="space-y-2 pt-1">
            {analytics.byStage.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-lg border border-border/70 px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className={cn("size-2 rounded-full", s.dotClass)} />
                  <span className="font-medium">{s.name}</span>
                </div>
                <div className="flex items-center gap-3 tabular-nums">
                  <span className="text-muted-foreground">{s.count} jobs</span>
                  <span className="font-semibold">{formatPeso(s.total)}</span>
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* WhatsApp Message Dialog */}
      <Dialog
        open={actionModal?.type === "whatsapp" && Boolean(actionOrder)}
        onOpenChange={(open) => !open && setActionModal(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageCircleIcon className="size-4 text-emerald-600" />
              Message on WhatsApp
            </DialogTitle>
            <DialogDescription>
              {actionOrder
                ? `${actionOrder.customerName} (${actionOrder.phone}) · RO ${actionOrder.orderNumber}`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Textarea
              rows={4}
              value={waMessage}
              onChange={(e) => setWaMessage(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setActionModal(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => {
                if (!actionOrder) return;
                appendActivity(
                  actionOrder.id,
                  `Sent WhatsApp update to ${actionOrder.customerName}`
                );
                toast.success("WhatsApp message queued", {
                  description: `Sent to ${actionOrder.customerName} (${actionOrder.phone})`,
                });
                setActionModal(null);
              }}
            >
              Send Message
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Advance Payment Dialog */}
      <Dialog
        open={actionModal?.type === "advance" && Boolean(actionOrder)}
        onOpenChange={(open) => !open && setActionModal(null)}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Add Advance Payment</DialogTitle>
            <DialogDescription>
              {actionOrder
                ? `RO ${actionOrder.orderNumber} · ${actionOrder.plate} (Total: ${formatPeso(actionOrder.amount)})`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveAdvance} className="space-y-3">
            <FieldGroup className="gap-3">
              <Field>
                <FieldLabel>Amount (₱)</FieldLabel>
                <Input
                  type="number"
                  min={1}
                  value={advanceAmount}
                  onChange={(e) => setAdvanceAmount(e.target.value)}
                  required
                />
              </Field>
              <Field>
                <FieldLabel>Payment Method</FieldLabel>
                <Select
                  value={advanceMethod}
                  onValueChange={(v) => setAdvanceMethod(v ?? "Cash")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cash">Cash</SelectItem>
                    <SelectItem value="GCash">GCash</SelectItem>
                    <SelectItem value="Card">Card</SelectItem>
                    <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </FieldGroup>
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setActionModal(null)}
              >
                Cancel
              </Button>
              <Button type="submit">Record Payment</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Create/Edit Healthcard Dialog */}
      <Dialog
        open={actionModal?.type === "healthcard" && Boolean(actionOrder)}
        onOpenChange={(open) => !open && setActionModal(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Vehicle Healthcard</DialogTitle>
            <DialogDescription>
              {actionOrder
                ? `${actionOrder.vehicle} · ${actionOrder.plate} (RO ${actionOrder.orderNumber})`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveHealthcard} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              {(["brakes", "tires", "battery", "fluids"] as const).map(
                (part) => (
                  <Field key={part}>
                    <FieldLabel className="capitalize">{part}</FieldLabel>
                    <Select
                      value={healthForm[part]}
                      onValueChange={(val) =>
                        setHealthForm((prev) => ({
                          ...prev,
                          [part]: val as HealthRating,
                        }))
                      }
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Good">Good</SelectItem>
                        <SelectItem value="Attention">Attention</SelectItem>
                        <SelectItem value="Replace">Replace</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                )
              )}
            </div>
            <Field>
              <FieldLabel>Inspection Remarks</FieldLabel>
              <Textarea
                rows={3}
                value={healthForm.remarks}
                onChange={(e) =>
                  setHealthForm((prev) => ({
                    ...prev,
                    remarks: e.target.value,
                  }))
                }
                placeholder="Technician observations..."
              />
            </Field>
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setActionModal(null)}
              >
                Cancel
              </Button>
              <Button type="submit">Save Healthcard</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Activity Log Dialog */}
      <Dialog
        open={actionModal?.type === "activity" && Boolean(actionOrder)}
        onOpenChange={(open) => !open && setActionModal(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Activity Log</DialogTitle>
            <DialogDescription>
              {actionOrder
                ? `RO ${actionOrder.orderNumber} · ${actionOrder.plate}`
                : ""}
            </DialogDescription>
          </DialogHeader>
          {actionOrder && (
            <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
              {(actionOrder.activityLog ?? []).map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-start justify-between gap-2 rounded-lg border border-border/70 bg-muted/30 px-3 py-2 text-xs"
                >
                  <div>
                    <div className="font-medium text-foreground">
                      {entry.action}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      by {entry.actor}
                    </div>
                  </div>
                  <span className="shrink-0 text-[11px] text-muted-foreground">
                    {entry.time}
                  </span>
                </div>
              ))}
              <div className="flex items-start justify-between gap-2 rounded-lg border border-border/70 bg-muted/30 px-3 py-2 text-xs">
                <div>
                  <div className="font-medium text-foreground">
                    Repair order created
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    by {actionOrder.createdBy}
                  </div>
                </div>
                <span className="shrink-0 text-[11px] text-muted-foreground">
                  {actionOrder.createdAgo}
                </span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Note Dialog */}
      <Dialog
        open={actionModal?.type === "note" && Boolean(actionOrder)}
        onOpenChange={(open) => !open && setActionModal(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Note</DialogTitle>
            <DialogDescription>
              {actionOrder
                ? `RO ${actionOrder.orderNumber} · ${actionOrder.plate}`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveNote} className="space-y-3">
            <Textarea
              rows={3}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Write an internal workshop note..."
              required
            />
            {actionOrder?.notes && actionOrder.notes.length > 0 && (
              <div className="max-h-32 space-y-1.5 overflow-y-auto">
                <div className="text-[11px] font-medium text-muted-foreground">
                  Previous Notes
                </div>
                {actionOrder.notes.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-md border border-border/70 bg-muted/30 px-2.5 py-1.5 text-xs"
                  >
                    <div>{n.text}</div>
                    <div className="text-[10px] text-muted-foreground">
                      {n.author} · {n.time}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setActionModal(null)}
              >
                Cancel
              </Button>
              <Button type="submit">Save Note</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
