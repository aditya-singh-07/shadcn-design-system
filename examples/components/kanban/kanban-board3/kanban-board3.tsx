"use client";

import { useMemo, useState, type SyntheticEvent } from "react";
import { format, isBefore, startOfDay } from "date-fns";
import {
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  ArrowDownWideNarrowIcon,
  CalendarIcon,
  CircleDollarSignIcon,
  CopyIcon,
  FileTextIcon,
  KanbanIcon,
  ListFilterIcon,
  ListIcon,
  MailIcon,
  MoreHorizontalIcon,
  MoveRightIcon,
  PencilIcon,
  PhoneIcon,
  PlusIcon,
  Trash2Icon,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import {
  KanbanBoard,
  KanbanCard,
  KanbanCards,
  KanbanHeader,
  KanbanProvider,
} from "@/components/ui/kanban";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Calendar } from "@/components/ui/calendar";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";

import {
  CURRENT_USER,
  createLeads,
  owners,
  stages,
  type Channel,
  type Lead,
} from "./data";

const stop = (event: SyntheticEvent) => event.stopPropagation();
const dndGuard = {
  onMouseDown: stop,
  onTouchStart: stop,
  onKeyDown: stop,
};

const channels: Record<Channel, { label: string; icon: LucideIcon }> = {
  email: { label: "Email", icon: MailIcon },
  call: { label: "Call", icon: PhoneIcon },
  document: { label: "Document", icon: FileTextIcon },
  payment: { label: "Payment", icon: CircleDollarSignIcon },
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const getOwner = (id: string) =>
  owners.find((owner) => owner.id === id) ?? owners[0];

const getStage = (id: string) =>
  stages.find((stage) => stage.id === id) ?? stages[0];

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;

function mergeVisible(all: Lead[], visible: Lead[]) {
  const visibleIds = new Set(visible.map((lead) => lead.id));
  const queue = [...visible];
  return all.map((lead) => (visibleIds.has(lead.id) ? queue.shift()! : lead));
}

const isOverdue = (lead: Lead) =>
  lead.column !== "closed" && isBefore(lead.due, startOfDay(new Date()));

type Draft = {
  id?: string;
  name: string;
  description: string;
  column: string;
  value: string;
  channel: Channel;
  owner: string;
  due: Date;
};

const emptyDraft = (column: string = stages[0].id): Draft => ({
  name: "",
  description: "",
  column,
  value: "",
  channel: "email",
  owner: CURRENT_USER,
  due: startOfDay(new Date()),
});

function ChannelMark({ lead }: { lead: Lead }) {
  const { label, icon: Icon } = channels[lead.channel];
  return (
    <span className="text-muted-foreground flex shrink-0 items-center" title={label}>
      <Icon className="size-3.5" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

function OwnerChip({ id }: { id: string }) {
  const owner = getOwner(id);
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      <Avatar size="sm">
        <AvatarImage src={owner.avatar} alt="" />
        <AvatarFallback>{initials(owner.name)}</AvatarFallback>
      </Avatar>
      <span className="line-clamp-1">{owner.name}</span>
    </span>
  );
}

function DueDate({ lead }: { lead: Lead }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center gap-1 text-xs",
        isOverdue(lead) ? "text-destructive" : "text-muted-foreground"
      )}
    >
      <CalendarIcon className="size-3.5" />
      {format(lead.due, "MMM d")}
      {isOverdue(lead) && <span className="sr-only">overdue</span>}
    </span>
  );
}

function LeadMenu({
  lead,
  onEdit,
  onMove,
  onDuplicate,
  onDelete,
}: {
  lead: Lead;
  onEdit: () => void;
  onMove: (column: string) => void;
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
          aria-label={`Actions for ${lead.name}`}
        >
          <MoreHorizontalIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44" {...dndGuard}>
        <DropdownMenuItem onSelect={onEdit}>
          <PencilIcon />
          Edit
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <MoveRightIcon />
            Move to
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent {...dndGuard}>
            <DropdownMenuRadioGroup value={lead.column} onValueChange={onMove}>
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

export default function KanbanBoard3() {
  const [leads, setLeads] = useState<Lead[]>(() => createLeads());
  const [view, setView] = useState<"board" | "list">("board");
  const [scope, setScope] = useState("all");
  const [channelFilter, setChannelFilter] = useState<Channel[]>([]);
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(() => emptyDraft());

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 6 },
    }),
    useSensor(KeyboardSensor)
  );

  const filterCount = channelFilter.length + (overdueOnly ? 1 : 0);

  const visible = useMemo(
    () =>
      leads.filter((lead) => {
        if (scope === "mine" && lead.owner !== CURRENT_USER) return false;
        if (scope === "large" && lead.value < 100000) return false;
        if (channelFilter.length && !channelFilter.includes(lead.channel))
          return false;
        if (overdueOnly && !isOverdue(lead)) return false;
        return true;
      }),
    [leads, scope, channelFilter, overdueOnly]
  );

  const closedCount = visible.filter((lead) => lead.column === "closed").length;

  const activeColumn = activeId
    ? leads.find((lead) => lead.id === activeId)?.column
    : undefined;

  const openNew = (column?: string) => {
    setDraft(emptyDraft(column));
    setDialogOpen(true);
  };

  const openEdit = (lead: Lead) => {
    setDraft({
      id: lead.id,
      name: lead.name,
      description: lead.description,
      column: lead.column,
      value: String(lead.value),
      channel: lead.channel,
      owner: lead.owner,
      due: lead.due,
    });
    setDialogOpen(true);
  };

  const saveDraft = () => {
    const name = draft.name.trim();
    if (!name) return;
    const fields = {
      name,
      description: draft.description.trim(),
      column: draft.column,
      value: Math.max(0, Number(draft.value) || 0),
      channel: draft.channel,
      owner: draft.owner,
      due: draft.due,
    };
    if (draft.id) {
      setLeads((current) =>
        current.map((lead) =>
          lead.id === draft.id ? { ...lead, ...fields } : lead
        )
      );
    } else {
      setLeads((current) => [
        ...current,
        { id: `l${Date.now()}`, ...fields },
      ]);
    }
    setDialogOpen(false);
  };

  const moveLead = (id: string, column: string) =>
    setLeads((current) => {
      const lead = current.find((item) => item.id === id);
      if (!lead || lead.column === column) return current;
      return [
        ...current.filter((item) => item.id !== id),
        { ...lead, column },
      ];
    });

  const duplicateLead = (id: string) =>
    setLeads((current) => {
      const index = current.findIndex((item) => item.id === id);
      if (index === -1) return current;
      const copy = {
        ...current[index],
        id: `l${Date.now()}`,
        name: `${current[index].name} (copy)`,
      };
      return [...current.slice(0, index + 1), copy, ...current.slice(index + 1)];
    });

  const deleteLead = (id: string) =>
    setLeads((current) => current.filter((item) => item.id !== id));

  const sortStage = (stageId: string, by: "value" | "due") =>
    setLeads((current) => {
      const inStage = current
        .filter((lead) => lead.column === stageId)
        .sort((a, b) =>
          by === "value" ? b.value - a.value : a.due.getTime() - b.due.getTime()
        );
      return [...current.filter((lead) => lead.column !== stageId), ...inStage];
    });

  const menuFor = (lead: Lead) => (
    <LeadMenu
      lead={lead}
      onEdit={() => openEdit(lead)}
      onMove={(target) => moveLead(lead.id, target)}
      onDuplicate={() => duplicateLead(lead.id)}
      onDelete={() => deleteLead(lead.id)}
    />
  );

  return (
    <div className="bg-background flex h-svh w-full flex-col overflow-hidden">
      <header className="flex shrink-0 flex-wrap items-center gap-3 border-b px-4 py-3 sm:px-6">
        <div className="min-w-0 flex-1 basis-full lg:basis-auto">
          <Breadcrumb>
            <BreadcrumbList className="text-sm">
              <BreadcrumbItem>
                <BreadcrumbLink href="#">Leads</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="text-muted-foreground">
                  Pipeline
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h1 className="text-lg font-semibold">Pipeline</h1>
            <p className="text-muted-foreground text-sm tabular-nums">
              {plural(visible.length, "lead")} · {closedCount} closed
            </p>
          </div>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto">
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            spacing={0}
            aria-label="View"
            value={view}
            onValueChange={(value) => value && setView(value as "board" | "list")}
          >
            <ToggleGroupItem value="board" aria-label="Board view">
              <KanbanIcon />
            </ToggleGroupItem>
            <ToggleGroupItem value="list" aria-label="List view">
              <ListIcon />
            </ToggleGroupItem>
          </ToggleGroup>
          <Select value={scope} onValueChange={setScope}>
            <SelectTrigger size="sm" className="w-32" aria-label="Lead scope">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All leads</SelectItem>
              <SelectItem value="mine">My leads</SelectItem>
              <SelectItem value="large">Over $100k</SelectItem>
            </SelectContent>
          </Select>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="outline" aria-label="Filter">
                <ListFilterIcon />
                <span className="hidden sm:inline">Filter</span>
                {filterCount > 0 && (
                  <Badge
                    variant="secondary"
                    className="h-4 min-w-4 px-1 tabular-nums"
                  >
                    {filterCount}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>Channel</DropdownMenuLabel>
              {(Object.keys(channels) as Channel[]).map((channel) => {
                const Icon = channels[channel].icon;
                return (
                  <DropdownMenuCheckboxItem
                    key={channel}
                    checked={channelFilter.includes(channel)}
                    onSelect={(event) => event.preventDefault()}
                    onCheckedChange={(checked) =>
                      setChannelFilter((current) =>
                        checked
                          ? [...current, channel]
                          : current.filter((item) => item !== channel)
                      )
                    }
                  >
                    <Icon />
                    {channels[channel].label}
                  </DropdownMenuCheckboxItem>
                );
              })}
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={overdueOnly}
                onSelect={(event) => event.preventDefault()}
                onCheckedChange={(checked) => setOverdueOnly(checked === true)}
              >
                Overdue only
              </DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={filterCount === 0}
                onSelect={() => {
                  setChannelFilter([]);
                  setOverdueOnly(false);
                }}
              >
                Clear filters
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            size="sm"
            className="ml-auto"
            onClick={() => openNew()}
            aria-label="Add lead"
          >
            <PlusIcon />
            <span className="hidden sm:inline">Add lead</span>
          </Button>
        </div>
      </header>

      {view === "board" ? (
        <div className="min-h-0 flex-1 overflow-x-auto p-4 sm:p-6">
          <KanbanProvider
            columns={stages}
            data={visible}
            sensors={sensors}
            onDataChange={(next) =>
              setLeads((current) => mergeVisible(current, next))
            }
            onDragStart={(event) => setActiveId(String(event.active.id))}
            onDragEnd={() => setActiveId(null)}
            onDragCancel={() => setActiveId(null)}
            className="min-w-max auto-cols-[18rem] gap-3"
          >
            {(stage) => {
              const items = visible.filter((lead) => lead.column === stage.id);
              const total = items.reduce((sum, lead) => sum + lead.value, 0);
              return (
                <KanbanBoard
                  key={stage.id}
                  id={stage.id}
                  className={cn(
                    "bg-muted/50 divide-y-0 rounded-xl border-0 text-sm shadow-none ring-1 [&>[data-slot=scroll-area]]:min-h-0 [&>[data-slot=scroll-area]]:flex-1 [&_[data-slot=scroll-area-viewport]>div]:block!",
                    activeColumn === stage.id
                      ? "ring-primary/20"
                      : "ring-transparent"
                  )}
                >
                  <KanbanHeader className="px-3 pt-3 pb-1 text-sm font-medium">
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden
                        className={cn("size-2 shrink-0 rounded-full", stage.dot)}
                      />
                      <span>{stage.name}</span>
                      <span className="text-muted-foreground tabular-nums">
                        {items.length}
                      </span>
                      <span className="text-muted-foreground ml-auto text-xs font-normal tabular-nums">
                        {currency.format(total)}
                      </span>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            className="text-muted-foreground"
                            aria-label={`${stage.name} options`}
                          >
                            <MoreHorizontalIcon />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-44">
                          <DropdownMenuItem onSelect={() => openNew(stage.id)}>
                            <PlusIcon />
                            Add lead
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onSelect={() => sortStage(stage.id, "value")}
                          >
                            <ArrowDownWideNarrowIcon />
                            Sort by value
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() => sortStage(stage.id, "due")}
                          >
                            <CalendarIcon />
                            Sort by due date
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </KanbanHeader>
                  <KanbanCards<Lead> id={stage.id} className="gap-2 p-2">
                    {(lead) => (
                      <KanbanCard
                        key={lead.id}
                        {...lead}
                        className="gap-3 rounded-xl shadow-none"
                      >
                        <div className="space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="line-clamp-1 text-sm font-medium">
                              {lead.name}
                            </p>
                            {menuFor(lead)}
                          </div>
                          <p className="text-muted-foreground line-clamp-1 text-xs">
                            {lead.description}
                          </p>
                        </div>
                        <p className="text-sm font-medium tabular-nums">
                          {currency.format(lead.value)}
                        </p>
                        <div className="text-muted-foreground flex items-center justify-between gap-3 text-xs">
                          <OwnerChip id={lead.owner} />
                          <div className="flex shrink-0 items-center gap-3">
                            <ChannelMark lead={lead} />
                            <DueDate lead={lead} />
                          </div>
                        </div>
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
                  <TableHead className="pl-4">Lead</TableHead>
                  <TableHead>Stage</TableHead>
                  <TableHead className="text-right">Value</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Due</TableHead>
                  <TableHead className="w-10 pr-4">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-muted-foreground h-24 text-center"
                    >
                      No leads match your filters.
                    </TableCell>
                  </TableRow>
                )}
                {visible.map((lead) => (
                  <TableRow key={lead.id}>
                    <TableCell className="pl-4">
                      <div className="font-medium">{lead.name}</div>
                      <div className="text-muted-foreground max-w-64 truncate text-xs">
                        {lead.description}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-muted-foreground flex items-center gap-1.5">
                        <span
                          aria-hidden
                          className={cn(
                            "size-2 rounded-full",
                            getStage(lead.column).dot
                          )}
                        />
                        {getStage(lead.column).name}
                      </span>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {currency.format(lead.value)}
                    </TableCell>
                    <TableCell>
                      <OwnerChip id={lead.owner} />
                    </TableCell>
                    <TableCell>
                      <DueDate lead={lead} />
                    </TableCell>
                    <TableCell className="pr-4">{menuFor(lead)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent
          className="max-h-[calc(100svh-2rem)] overflow-y-auto"
          initialFocus={false}
        >
          <DialogHeader>
            <DialogTitle>{draft.id ? "Edit lead" : "Add lead"}</DialogTitle>
            <DialogDescription>
              {draft.id
                ? "Update the deal details and stage."
                : "Add a new lead to the pipeline."}
            </DialogDescription>
          </DialogHeader>
          <form
            id="kanban-3-lead-form"
            onSubmit={(event) => {
              event.preventDefault();
              saveDraft();
            }}
          >
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="kanban-3-name">Deal name</FieldLabel>
                <Input
                  id="kanban-3-name"
                  placeholder="Company or project"
                  value={draft.name}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="kanban-3-description">
                  Description
                </FieldLabel>
                <Textarea
                  id="kanban-3-description"
                  placeholder="What are they looking for?"
                  className="min-h-16"
                  value={draft.description}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="kanban-3-value">Value</FieldLabel>
                  <InputGroup>
                    <InputGroupAddon>
                      <InputGroupText>$</InputGroupText>
                    </InputGroupAddon>
                    <InputGroupInput
                      id="kanban-3-value"
                      inputMode="numeric"
                      placeholder="0"
                      value={draft.value}
                      onChange={(event) =>
                        setDraft((current) => ({
                          ...current,
                          value: event.target.value.replace(/[^0-9]/g, ""),
                        }))
                      }
                    />
                  </InputGroup>
                </Field>
                <Field>
                  <FieldLabel htmlFor="kanban-3-stage">Stage</FieldLabel>
                  <Select
                    value={draft.column}
                    onValueChange={(column: string | null) =>
                      column && setDraft((current) => ({ ...current, column }))
                    }
                  >
                    <SelectTrigger id="kanban-3-stage" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {stages.map((stage) => (
                        <SelectItem key={stage.id} value={stage.id}>
                          <span
                            aria-hidden
                            className={cn("size-2 rounded-full", stage.dot)}
                          />
                          {stage.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel htmlFor="kanban-3-owner">Owner</FieldLabel>
                  <Select
                    value={draft.owner}
                    onValueChange={(owner: string | null) =>
                      owner && setDraft((current) => ({ ...current, owner }))
                    }
                  >
                    <SelectTrigger id="kanban-3-owner" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {owners.map((owner) => (
                        <SelectItem key={owner.id} value={owner.id}>
                          <Avatar className="size-5">
                            <AvatarImage src={owner.avatar} alt="" />
                            <AvatarFallback>
                              {initials(owner.name)}
                            </AvatarFallback>
                          </Avatar>
                          {owner.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel htmlFor="kanban-3-channel">Channel</FieldLabel>
                  <Select
                    value={draft.channel}
                    onValueChange={(channel: string | null) =>
                      channel &&
                      setDraft((current) => ({
                        ...current,
                        channel: channel as Channel,
                      }))
                    }
                  >
                    <SelectTrigger id="kanban-3-channel" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(channels) as Channel[]).map((channel) => {
                        const Icon = channels[channel].icon;
                        return (
                          <SelectItem key={channel} value={channel}>
                            <Icon />
                            {channels[channel].label}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </Field>
              </div>
              <Field>
                <FieldLabel htmlFor="kanban-3-due">Due date</FieldLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      id="kanban-3-due"
                      variant="outline"
                      className="w-full justify-start font-normal"
                    >
                      <CalendarIcon />
                      {format(draft.due, "MMM d, yyyy")}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={draft.due}
                      defaultMonth={draft.due}
                      onSelect={(date) =>
                        date && setDraft((current) => ({ ...current, due: date }))
                      }
                    />
                  </PopoverContent>
                </Popover>
              </Field>
            </FieldGroup>
          </form>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              type="submit"
              form="kanban-3-lead-form"
              disabled={!draft.name.trim()}
            >
              {draft.id ? "Save changes" : "Add lead"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
