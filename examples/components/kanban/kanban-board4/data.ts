export type ItemKind = "appointment" | "order";

export type StageGroup = "appointment" | "order";

export type StageConfig = {
  id: string;
  name: string;
  group: StageGroup;
  dot: string;
  /** Default visibility in unified mode */
  defaultVisible: boolean;
  /** Total count badge hint from live system (optional) */
  badgeCount?: number;
  /** Original stages combined into this column when merged */
  mergedStages?: StageConfig[];
};

export type BoardPreset = "unified" | "orders" | "appointments" | "custom";

export type ColumnSize = "compact" | "default" | "wide";

export type CardDensity = "compact" | "comfortable" | "detailed";

export type CardAccent = "none" | "left" | "top";

export type DefaultSort = "manual" | "value-desc" | "date-asc";

export type CardFieldKey =
  | "reference"
  | "value"
  | "vehicle"
  | "phone"
  | "tags"
  | "delayOrStatus"
  | "createdBy"
  | "deliveryDate"
  | "quickActions";

export const STAGE_COLORS = [
  { label: "Amber", dot: "bg-amber-500", borderL: "border-l-amber-500", borderT: "border-t-amber-500" },
  { label: "Teal", dot: "bg-teal-500", borderL: "border-l-teal-500", borderT: "border-t-teal-500" },
  { label: "Sky", dot: "bg-sky-500", borderL: "border-l-sky-500", borderT: "border-t-sky-500" },
  { label: "Blue", dot: "bg-blue-600", borderL: "border-l-blue-600", borderT: "border-t-blue-600" },
  { label: "Indigo", dot: "bg-indigo-500", borderL: "border-l-indigo-500", borderT: "border-t-indigo-500" },
  { label: "Emerald", dot: "bg-emerald-500", borderL: "border-l-emerald-500", borderT: "border-t-emerald-500" },
  { label: "Orange", dot: "bg-orange-500", borderL: "border-l-orange-500", borderT: "border-t-orange-500" },
  { label: "Rose", dot: "bg-rose-500", borderL: "border-l-rose-500", borderT: "border-t-rose-500" },
  { label: "Violet", dot: "bg-violet-500", borderL: "border-l-violet-500", borderT: "border-t-violet-500" },
  { label: "Neutral", dot: "bg-zinc-400", borderL: "border-l-zinc-400", borderT: "border-t-zinc-400" },
] as const;

export type BoardConfig = {
  preset: BoardPreset;
  stages: StageConfig[];
  visibleStages: string[];
  includeAppointments: boolean;
  includeOrders: boolean;
  autoConvertOnOrderDrop: boolean;
  hideEmptyColumns: boolean;
  showColumnTotals: boolean;
  showStageTypeBadge: boolean;
  wipLimit: number;
  defaultSort: DefaultSort;
  columnSize: ColumnSize;
  cardDensity: CardDensity;
  cardAccent: CardAccent;
  fields: Record<CardFieldKey, boolean>;
};

export type ServiceItem = {
  id: string;
  /** Required by KanbanProvider (`column` maps to stage id) */
  column: string;
  /** Required by KanbanProvider (`name` is used for accessibility announcements) */
  name: string;
  kind: ItemKind;
  reference: string;
  statusTag: string;
  customerName: string;
  phone?: string;
  customerBadge?: string;
  billTo?: string;
  tag?: string;
  vehicle: string;
  registration: string;
  value: number;
  createdBy: string;
  createdAgo: string;
  dateLabel: string;
  dateTimestamp: number;
  alertLabel?: string;
  alertTone?: "destructive" | "warning";
};

export const ALL_STAGES: StageConfig[] = [
  // Appointment stages
  {
    id: "requested",
    name: "Requested",
    group: "appointment",
    dot: "bg-amber-500",
    defaultVisible: true,
  },
  {
    id: "confirmed",
    name: "Confirmed",
    group: "appointment",
    dot: "bg-teal-500",
    defaultVisible: true,
  },
  {
    id: "converted",
    name: "Converted",
    group: "appointment",
    dot: "bg-sky-500",
    defaultVisible: false,
  },
  {
    id: "cancelled",
    name: "Cancelled",
    group: "appointment",
    dot: "bg-rose-500",
    defaultVisible: false,
  },
  {
    id: "expired",
    name: "Expired",
    group: "appointment",
    dot: "bg-zinc-400",
    defaultVisible: false,
  },
  // Order stages
  {
    id: "open",
    name: "Open",
    group: "order",
    dot: "bg-blue-600",
    defaultVisible: true,
  },
  {
    id: "wip",
    name: "WIP",
    group: "order",
    dot: "bg-indigo-500",
    defaultVisible: true,
  },
  {
    id: "ready",
    name: "Ready",
    group: "order",
    dot: "bg-emerald-500",
    defaultVisible: true,
  },
  {
    id: "payment_due",
    name: "Payment Due",
    group: "order",
    dot: "bg-orange-500",
    defaultVisible: true,
  },
  {
    id: "completed",
    name: "Completed",
    group: "order",
    dot: "bg-primary",
    defaultVisible: true,
  },
];

export const PRESET_CONFIGS: Record<
  Exclude<BoardPreset, "custom">,
  Pick<
    BoardConfig,
    "preset" | "visibleStages" | "includeAppointments" | "includeOrders"
  >
> = {
  unified: {
    preset: "unified",
    visibleStages: ALL_STAGES.filter((s) => s.defaultVisible).map((s) => s.id),
    includeAppointments: true,
    includeOrders: true,
  },
  orders: {
    preset: "orders",
    visibleStages: ALL_STAGES.filter((s) => s.group === "order").map(
      (s) => s.id
    ),
    includeAppointments: false,
    includeOrders: true,
  },
  appointments: {
    preset: "appointments",
    visibleStages: ALL_STAGES.filter((s) => s.group === "appointment").map(
      (s) => s.id
    ),
    includeAppointments: true,
    includeOrders: false,
  },
};

export const DEFAULT_BOARD_CONFIG: BoardConfig = {
  ...PRESET_CONFIGS.unified,
  stages: ALL_STAGES,
  autoConvertOnOrderDrop: true,
  hideEmptyColumns: false,
  showColumnTotals: true,
  showStageTypeBadge: true,
  wipLimit: 0,
  defaultSort: "manual",
  columnSize: "default",
  cardDensity: "comfortable",
  cardAccent: "left",
  fields: {
    reference: true,
    value: true,
    vehicle: true,
    phone: true,
    tags: true,
    delayOrStatus: true,
    createdBy: true,
    deliveryDate: true,
    quickActions: true,
  },
};

export function createInitialItems(): ServiceItem[] {
  return [
    // Appointments from screenshot 2
    {
      id: "apt-1",
      column: "requested",
      name: "aadi s — Renault Captur DIESEL",
      kind: "appointment",
      reference: "APT-101",
      statusTag: "REQUESTED",
      customerName: "aadi s",
      vehicle: "Renault Captur DIESEL",
      registration: "FRE5T546",
      value: 0,
      createdBy: "Aditya Singh",
      createdAgo: "Today",
      dateLabel: "November 11th 2026, 10:00 AM",
      dateTimestamp: new Date("2026-11-11T10:00:00").getTime(),
      alertLabel: "No Show",
      alertTone: "warning",
    },
    {
      id: "apt-2",
      column: "requested",
      name: "aadi s — Renault Captur DIESEL (Follow-up)",
      kind: "appointment",
      reference: "APT-102",
      statusTag: "REQUESTED",
      customerName: "aadi s",
      vehicle: "Renault Captur DIESEL",
      registration: "FRE5T546",
      value: 0,
      createdBy: "Aditya Singh",
      createdAgo: "Today",
      dateLabel: "November 11th 2026, 10:00 AM",
      dateTimestamp: new Date("2026-11-11T10:00:00").getTime(),
      alertLabel: "No Show",
      alertTone: "warning",
    },

    // Open Orders from screenshot 1
    {
      id: "ord-1352",
      column: "open",
      name: "#1352 Ganesh — Audi 80 90 PETROL",
      kind: "order",
      reference: "#1352",
      statusTag: "CREATED",
      customerName: "Ganesh",
      phone: "6165765757",
      tag: "general",
      vehicle: "Audi 80 90 PETROL",
      registration: "SDFDSFDSF",
      value: 4220,
      createdBy: "Aditya Singh",
      createdAgo: "2 Months Ago",
      dateLabel: "08 Oct 2026 12:00 AM",
      dateTimestamp: new Date("2026-10-08T00:00:00").getTime(),
      alertLabel: "Delivery delayed 2 months",
      alertTone: "destructive",
    },
    {
      id: "ord-1348",
      column: "open",
      name: "#1348 Aadi — Audi Allroad Quattro PETROL",
      kind: "order",
      reference: "#1348",
      statusTag: "CREATED",
      customerName: "Aadi",
      phone: "618454848061",
      customerBadge: "B2B CUSTOMER",
      billTo: "Aadi",
      tag: "general",
      vehicle: "Audi Allroad Quattro PETROL",
      registration: "SDG36546HPK",
      value: 720,
      createdBy: "Aditya Singh",
      createdAgo: "2 Months Ago",
      dateLabel: "04 Sep 2026 12:42 AM",
      dateTimestamp: new Date("2026-09-04T00:42:00").getTime(),
      alertLabel: "Delivery delayed 3 months",
      alertTone: "destructive",
    },
    {
      id: "ord-1346",
      column: "open",
      name: "#1346 Mayuri S — Infiniti Elf Truck DIESEL",
      kind: "order",
      reference: "#1346",
      statusTag: "CREATED",
      customerName: "Mayuri S",
      phone: "616477565",
      vehicle: "Infiniti Elf Truck DIESEL",
      registration: "SD43345",
      value: 200.33,
      createdBy: "Part / Service Change Restricted",
      createdAgo: "2 Months Ago",
      dateLabel: "23 Sep 2026 08:26 PM",
      dateTimestamp: new Date("2026-09-23T20:26:00").getTime(),
      alertLabel: "Delivery delayed 2 months",
      alertTone: "destructive",
    },
    {
      id: "ord-1345",
      column: "open",
      name: "#1345 Ananya P — ABARTH ABARTH OTHERS DIESEL",
      kind: "order",
      reference: "#1345",
      statusTag: "CREATED",
      customerName: "Ananya P",
      phone: "6167864575467",
      billTo: "Ananya P",
      vehicle: "ABARTH ABARTH OTHERS DIESEL",
      registration: "FSDEFEWFWE",
      value: 0.67,
      createdBy: "Aditya Singh",
      createdAgo: "2 Months Ago",
      dateLabel: "23 Sep 2026 08:20 PM",
      dateTimestamp: new Date("2026-09-23T20:20:00").getTime(),
      alertLabel: "Delivery delayed 2 months",
      alertTone: "destructive",
    },
    {
      id: "ord-1344",
      column: "wip",
      name: "#1344 Rohan K — Repair Order",
      kind: "order",
      reference: "#1344",
      statusTag: "CREATED",
      customerName: "Rohan K",
      phone: "6165760011",
      tag: "general",
      vehicle: "Volkswagen Polo PETROL",
      registration: "KA01AB1344",
      value: 200,
      createdBy: "Aditya Singh",
      createdAgo: "2 Months Ago",
      dateLabel: "10 Oct 2026 11:00 AM",
      dateTimestamp: new Date("2026-10-10T11:00:00").getTime(),
    },
  ];
}
