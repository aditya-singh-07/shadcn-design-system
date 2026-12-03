import { ALL_STAGES } from "../kanban-board4/data";

export type ItemKind = "appointment" | "order";

export type SwimlaneBy = "none" | "createdBy" | "type" | "tag" | "subStatus";

export type SearchBy = "all" | "customer" | "vin" | "plate";

export type CardColorBy = "none" | "column";

export type CardAccentPosition = "left" | "top";

export type CardDensity = "compact" | "standard" | "detailed";

export type ColumnSize = "compact" | "default" | "wide";

export type CardFieldKey =
  | "reference"
  | "value"
  | "vehicle"
  | "phone"
  | "subStatus"
  | "tags"
  | "documents"
  | "alert"
  | "createdBy"
  | "deliveryDate";

export type DocumentRef = {
  label: string;
  ref?: string;
};

export type BoardColumn = {
  id: string;
  name: string;
  group: "appointment" | "order";
  dot: string;
  minWip?: number;
  maxWip?: number;
  defaultVisible: boolean;
  mergedColumns?: BoardColumn[];
};

export type QuickFilter = {
  id: string;
  label: string;
  kind: "builtin" | "custom";
  query?: string;
};

export type WorkItem = {
  id: string;
  column: string;
  name: string;
  kind: ItemKind;
  reference: string;
  statusTag: string;
  subStatus?: string;
  customerName: string;
  phone?: string;
  billTo?: string;
  vehicle: string;
  registration: string;
  vin?: string;
  value: number;
  originalValue?: number;
  discountLabel?: string;
  isCredit?: boolean;
  isCounterSale?: boolean;
  tags: string[];
  delayed?: boolean;
  alertLabel?: string;
  alertTone?: "destructive" | "warning";
  documents?: DocumentRef[];
  createdBy: string;
  createdAgo: string;
  createdTimestamp: number;
  dateLabel: string;
  dateTimestamp: number;
};

export type WorkflowActionType =
  | "set_status_tag"
  | "set_sub_status"
  | "add_tag"
  | "clear_alert"
  | "convert_to_order";

export type WorkflowRule = {
  id: string;
  enabled: boolean;
  triggerStageId: string;
  actionType: WorkflowActionType;
  actionValue?: string;
};

export type BoardConfig = {
  columns: BoardColumn[];
  visibleColumnIds: string[];
  swimlaneBy: SwimlaneBy;
  showEmptySwimlanes: boolean;
  hideEmptyColumns: boolean;
  showWipLimits: boolean;
  showColumnTotals: boolean;
  autoConvertAppointmentToOrder: boolean;
  enforceTransitions: boolean;
  transitions: Record<string, string[]>;
  workflowRules: WorkflowRule[];
  columnSize: ColumnSize;
  cardDensity: CardDensity;
  cardColorBy: CardColorBy;
  cardAccentPosition: CardAccentPosition;
  fields: Record<CardFieldKey, boolean>;
  quickFilters: QuickFilter[];
};

export const COLUMN_COLORS = [
  { label: "Amber", dot: "bg-amber-500", borderL: "border-l-amber-500", borderT: "border-t-amber-500" },
  { label: "Teal", dot: "bg-teal-500", borderL: "border-l-teal-500", borderT: "border-t-teal-500" },
  { label: "Sky", dot: "bg-sky-500", borderL: "border-l-sky-500", borderT: "border-t-sky-500" },
  { label: "Blue", dot: "bg-blue-600", borderL: "border-l-blue-600", borderT: "border-t-blue-600" },
  { label: "Indigo", dot: "bg-indigo-500", borderL: "border-l-indigo-500", borderT: "border-t-indigo-500" },
  { label: "Emerald", dot: "bg-emerald-500", borderL: "border-l-emerald-500", borderT: "border-t-emerald-500" },
  { label: "Orange", dot: "bg-orange-500", borderL: "border-l-orange-500", borderT: "border-t-orange-500" },
  { label: "Rose", dot: "bg-rose-500", borderL: "border-l-rose-500", borderT: "border-t-rose-500" },
  { label: "Zinc", dot: "bg-zinc-400", borderL: "border-l-zinc-400", borderT: "border-t-zinc-400" },
] as const;

const STAGE_META: Record<string, { minWip?: number; maxWip?: number }> = {
  requested: { maxWip: 5 },
  confirmed: { maxWip: 5 },
  converted: { maxWip: 5 },
  open: { minWip: 1, maxWip: 4 },
  wip: { minWip: 1, maxWip: 3 },
  ready: { maxWip: 4 },
  payment_due: { maxWip: 5 },
};

export const DEFAULT_COLUMNS: BoardColumn[] = ALL_STAGES.map((stage) => ({
  id: stage.id,
  name: stage.name,
  group: stage.group,
  dot: stage.dot,
  minWip: STAGE_META[stage.id]?.minWip,
  maxWip: STAGE_META[stage.id]?.maxWip,
  defaultVisible: stage.defaultVisible,
}));

export const DEFAULT_QUICK_FILTERS: QuickFilter[] = [
  { id: "appointments", label: "Appointments", kind: "builtin" },
  { id: "orders", label: "Orders", kind: "builtin" },
];

export const DEFAULT_TRANSITIONS: Record<string, string[]> = {
  requested: ["confirmed", "open", "cancelled", "expired"],
  confirmed: ["converted", "open", "cancelled"],
  converted: ["open", "wip"],
  open: ["wip", "ready", "payment_due"],
  wip: ["ready", "payment_due", "open"],
  ready: ["payment_due", "completed", "wip"],
  payment_due: ["completed", "ready"],
  completed: ["payment_due"],
};

export const DEFAULT_WORKFLOW_RULES: WorkflowRule[] = [
  {
    id: "wf-1",
    enabled: true,
    triggerStageId: "wip",
    actionType: "set_status_tag",
    actionValue: "IN PROGRESS",
  },
  {
    id: "wf-2",
    enabled: true,
    triggerStageId: "payment_due",
    actionType: "set_status_tag",
    actionValue: "PAYMENT DUE",
  },
  {
    id: "wf-3",
    enabled: true,
    triggerStageId: "completed",
    actionType: "clear_alert",
  },
];

export const DEFAULT_BOARD_CONFIG: BoardConfig = {
  columns: DEFAULT_COLUMNS,
  visibleColumnIds: DEFAULT_COLUMNS.filter((c) => c.defaultVisible).map(
    (c) => c.id
  ),
  swimlaneBy: "none",
  showEmptySwimlanes: false,
  hideEmptyColumns: false,
  showWipLimits: true,
  showColumnTotals: true,
  autoConvertAppointmentToOrder: true,
  enforceTransitions: false,
  transitions: DEFAULT_TRANSITIONS,
  workflowRules: DEFAULT_WORKFLOW_RULES,
  columnSize: "default",
  cardDensity: "standard",
  cardColorBy: "none",
  cardAccentPosition: "left",
  fields: {
    reference: true,
    value: true,
    vehicle: true,
    phone: true,
    subStatus: true,
    tags: true,
    documents: true,
    alert: true,
    createdBy: true,
    deliveryDate: true,
  },
  quickFilters: DEFAULT_QUICK_FILTERS,
};

export function createInitialItems(): WorkItem[] {
  const now = Date.now();
  const min = 60_000;
  const hour = 60 * min;
  const day = 24 * hour;

  return [
    // Appointments from screenshot 2 & kanban-board4
    {
      id: "apt-1",
      column: "requested",
      name: "APT-101 aadi s — Renault Captur DIESEL",
      kind: "appointment",
      reference: "APT-101",
      statusTag: "REQUESTED",
      customerName: "aadi s",
      vehicle: "Renault Captur DIESEL",
      registration: "FRE5T546",
      value: 0,
      tags: [],
      alertLabel: "No Show",
      alertTone: "warning",
      createdBy: "Aditya Singh",
      createdAgo: "Today",
      createdTimestamp: now - 2 * hour,
      dateLabel: "November 11th 2026, 10:00 AM",
      dateTimestamp: new Date("2026-11-11T10:00:00").getTime(),
    },
    {
      id: "apt-2",
      column: "requested",
      name: "APT-102 aadi s — Renault Captur DIESEL (Follow-up)",
      kind: "appointment",
      reference: "APT-102",
      statusTag: "REQUESTED",
      customerName: "aadi s",
      vehicle: "Renault Captur DIESEL",
      registration: "FRE5T546",
      value: 0,
      tags: [],
      alertLabel: "No Show",
      alertTone: "warning",
      createdBy: "Aditya Singh",
      createdAgo: "Today",
      createdTimestamp: now - 3 * hour,
      dateLabel: "November 11th 2026, 10:00 AM",
      dateTimestamp: new Date("2026-11-11T10:00:00").getTime(),
    },

    // Open & WIP Orders from screenshot 1 & kanban-board4
    {
      id: "ord-1352",
      column: "open",
      name: "#1352 Ganesh — Audi 80 90 PETROL",
      kind: "order",
      reference: "#1352",
      statusTag: "CREATED",
      customerName: "Ganesh",
      phone: "6165765757",
      vehicle: "Audi 80 90 PETROL",
      registration: "SDFDSFDSF",
      value: 4220,
      tags: ["general"],
      delayed: true,
      alertLabel: "Delivery delayed 2 months",
      alertTone: "destructive",
      documents: [{ label: "Repair Order" }],
      createdBy: "Aditya Singh",
      createdAgo: "2 Months Ago",
      createdTimestamp: now - 60 * day,
      dateLabel: "08 Oct 2026 12:00 AM",
      dateTimestamp: new Date("2026-10-08T00:00:00").getTime(),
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
      billTo: "Aadi",
      vehicle: "Audi Allroad Quattro PETROL",
      registration: "SDG36546HPK",
      value: 720,
      tags: ["B2B CUSTOMER", "general"],
      delayed: true,
      alertLabel: "Delivery delayed 3 months",
      alertTone: "destructive",
      documents: [{ label: "Repair Order" }],
      createdBy: "Aditya Singh",
      createdAgo: "2 Months Ago",
      createdTimestamp: now - 62 * day,
      dateLabel: "04 Sep 2026 12:42 AM",
      dateTimestamp: new Date("2026-09-04T00:42:00").getTime(),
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
      tags: [],
      delayed: true,
      alertLabel: "Delivery delayed 2 months",
      alertTone: "destructive",
      documents: [{ label: "Repair Order" }],
      createdBy: "Part / Service Change Restricted",
      createdAgo: "2 Months Ago",
      createdTimestamp: now - 61 * day,
      dateLabel: "23 Sep 2026 08:26 PM",
      dateTimestamp: new Date("2026-09-23T20:26:00").getTime(),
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
      tags: [],
      delayed: true,
      alertLabel: "Delivery delayed 2 months",
      alertTone: "destructive",
      documents: [{ label: "Repair Order" }],
      createdBy: "Aditya Singh",
      createdAgo: "2 Months Ago",
      createdTimestamp: now - 59 * day,
      dateLabel: "23 Sep 2026 08:20 PM",
      dateTimestamp: new Date("2026-09-23T20:20:00").getTime(),
    },
    {
      id: "ord-1344",
      column: "wip",
      name: "#1344 Rohan K — Volkswagen Polo PETROL",
      kind: "order",
      reference: "#1344",
      statusTag: "CREATED",
      customerName: "Rohan K",
      phone: "6165760011",
      vehicle: "Volkswagen Polo PETROL",
      registration: "KA01AB1344",
      vin: "WVWZZZ6RZHY001344",
      value: 200,
      tags: ["general"],
      documents: [{ label: "Repair Order" }],
      createdBy: "Aditya Singh",
      createdAgo: "2 Months Ago",
      createdTimestamp: now - 58 * day,
      dateLabel: "10 Oct 2026 11:00 AM",
      dateTimestamp: new Date("2026-10-10T11:00:00").getTime(),
    },

    // Real WIP (IN PROGRESS) Orders from screenshot
    {
      id: "ord-1393",
      column: "wip",
      name: "#1393 Aadi 1 — Lamborghini Diablo PETROL",
      kind: "order",
      reference: "#1393",
      statusTag: "IN PROGRESS",
      subStatus: "xyz",
      customerName: "Aadi 1",
      phone: "613454646",
      billTo: "Aadi 1",
      vehicle: "Lamborghini Diablo PETROL",
      registration: "WAD3535",
      vin: "ZA9DU01B0XLA1393",
      value: 0,
      tags: ["Premium"],
      delayed: true,
      alertLabel: "Delivery delayed 6 days",
      alertTone: "destructive",
      documents: [{ label: "Repair Order" }],
      createdBy: "Aditya Singh",
      createdAgo: "6 Days Ago",
      createdTimestamp: now - 6 * day,
      dateLabel: "28 Nov 2026 12:22 AM",
      dateTimestamp: new Date("2026-11-28T00:22:00").getTime(),
    },
    {
      id: "ord-1360",
      column: "wip",
      name: "#1360 Ganesh Pujari — Audi A1 PETROL",
      kind: "order",
      reference: "#1360",
      statusTag: "IN PROGRESS",
      subStatus: "CREATE",
      customerName: "Ganesh Pujari",
      phone: "6145645654645645",
      billTo: "Ganesh Pujari",
      vehicle: "Audi A1 PETROL",
      registration: "ASD54645654",
      vin: "WAUZZZ8X0GB001360",
      value: 0,
      tags: [],
      delayed: true,
      alertLabel: "Delivery delayed a month",
      alertTone: "destructive",
      documents: [{ label: "Repair Order" }],
      createdBy: "Aditya Singh",
      createdAgo: "A Month Ago",
      createdTimestamp: now - 30 * day,
      dateLabel: "24 Oct 2026 03:45 AM",
      dateTimestamp: new Date("2026-10-24T03:45:00").getTime(),
    },
    {
      id: "ord-1359",
      column: "wip",
      name: "#1359 aadi s — Renault Captur DIESEL",
      kind: "order",
      reference: "#1359",
      statusTag: "IN PROGRESS",
      subStatus: "CREATE",
      customerName: "aadi s",
      phone: "61436546",
      billTo: "aadi s",
      vehicle: "Renault Captur DIESEL",
      registration: "FRE5T546",
      vin: "VF12RFL1H54001359",
      value: 2415,
      tags: [],
      delayed: true,
      alertLabel: "Delivery delayed a month",
      alertTone: "destructive",
      documents: [{ label: "Repair Order" }],
      createdBy: "Aditya Singh",
      createdAgo: "A Month Ago",
      createdTimestamp: now - 30 * day,
      dateLabel: "24 Oct 2026 03:44 AM",
      dateTimestamp: new Date("2026-10-24T03:44:00").getTime(),
    },
    {
      id: "ord-1254",
      column: "wip",
      name: "#1254 Mayuri S — Infiniti Elf Truck DIESEL",
      kind: "order",
      reference: "#1254",
      statusTag: "IN PROGRESS",
      subStatus: "CREATE",
      customerName: "Mayuri S",
      phone: "616477565",
      vehicle: "Infiniti Elf Truck DIESEL",
      registration: "SD43345",
      vin: "JN1TBNT30Z0001254",
      value: 6250,
      tags: [],
      delayed: true,
      alertLabel: "Delivery delayed 7 months",
      alertTone: "destructive",
      documents: [{ label: "Repair Order" }],
      createdBy: "Aditya Singh",
      createdAgo: "7 Months Ago",
      createdTimestamp: now - 210 * day,
      dateLabel: "15 May 2026 10:00 AM",
      dateTimestamp: new Date("2026-05-15T10:00:00").getTime(),
    },

    // Payment Due Orders from screenshot 3
    {
      id: "ord-1401",
      column: "payment_due",
      name: "#1401 AMC Customer — Audi 80 90 PETROL",
      kind: "order",
      reference: "#1401",
      statusTag: "PAYMENT DUE",
      customerName: "AMC Customer",
      phone: "6191765435345",
      billTo: "AMC Customer",
      vehicle: "Audi 80 90 PETROL",
      registration: "EF34534543",
      value: 0,
      originalValue: 4067.83,
      discountLabel: "$4,068 Disc.",
      tags: ["Premium"],
      documents: [
        { label: "Repair Order" },
        { label: "Invoice", ref: "AD-783" },
      ],
      createdBy: "Aditya Singh",
      createdAgo: "35 Minutes Ago",
      createdTimestamp: now - 35 * min,
      dateLabel: "03 Dec 2026 03:40 PM",
      dateTimestamp: new Date("2026-12-03T15:40:00").getTime(),
    },
    {
      id: "ord-1399",
      column: "payment_due",
      name: "#1399 Aadi 2 — Audi 80 90 PETROL",
      kind: "order",
      reference: "#1399",
      statusTag: "PAYMENT DUE",
      customerName: "Aadi 2",
      phone: "914564645",
      billTo: "Aadi 2",
      vehicle: "Audi 80 90 PETROL",
      registration: "EFW436456",
      value: 200,
      isCredit: true,
      tags: ["Corporate"],
      documents: [
        { label: "Repair Order" },
        { label: "Invoice", ref: "AD-781" },
        { label: "Warranty", ref: "AD-781" },
      ],
      createdBy: "Aditya Singh",
      createdAgo: "An Hour Ago",
      createdTimestamp: now - 1 * hour,
      dateLabel: "03 Dec 2026 03:25 PM",
      dateTimestamp: new Date("2026-12-03T15:25:00").getTime(),
    },
    {
      id: "ord-1398",
      column: "payment_due",
      name: "#1398 Tax Exempted — Audi A1 DIESEL",
      kind: "order",
      reference: "#1398",
      statusTag: "PAYMENT DUE",
      customerName: "Tax Exempted",
      phone: "61667657567",
      billTo: "Tax Exempted",
      vehicle: "Audi A1 DIESEL",
      registration: "AASDF656",
      value: 0.29,
      tags: ["general"],
      documents: [
        { label: "Repair Order" },
        { label: "Invoice", ref: "AD-780" },
      ],
      createdBy: "Aditya Singh",
      createdAgo: "6 Hours Ago",
      createdTimestamp: now - 6 * hour,
      dateLabel: "03 Dec 2026 10:35 AM",
      dateTimestamp: new Date("2026-12-03T10:35:00").getTime(),
    },
    {
      id: "ord-1392",
      column: "payment_due",
      name: "#1392 aadi s — Renault Captur DIESEL",
      kind: "order",
      reference: "#1392",
      statusTag: "PAYMENT DUE",
      customerName: "aadi s",
      phone: "61436546",
      vehicle: "Renault Captur DIESEL",
      registration: "FRE5T546",
      value: 2415,
      isCounterSale: true,
      tags: ["Counter sale"],
      documents: [{ label: "Repair Order" }],
      createdBy: "Aditya Singh",
      createdAgo: "1 Day Ago",
      createdTimestamp: now - 1 * day,
      dateLabel: "02 Dec 2026 05:00 PM",
      dateTimestamp: new Date("2026-12-02T17:00:00").getTime(),
    },
  ];
}
