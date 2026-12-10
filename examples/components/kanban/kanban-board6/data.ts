export type StageId = "open" | "wip" | "ready" | "payment_due" | "completed";

export type FuelType = "Petrol" | "Diesel" | "Hybrid" | "EV";

export type CustomerTier = "VIP" | "Fleet" | "Premium" | "Corporate";

export type StatusBadgeTone = "late" | "waiting" | "invoiced" | "paid";

export type CardTagTone = "warning" | "neutral" | "info";

export type CardTag = {
  label: string;
  tone: CardTagTone;
  icon?:
    | "inspection"
    | "priority"
    | "repeat"
    | "road_test"
    | "warranty"
    | "insurance"
    | "counter_sale"
    | "credit";
};

export type Technician = {
  id: string;
  initials: string;
  name: string;
  colorClass: string;
};

export type ChecklistTask = {
  id: string;
  title: string;
  done: boolean;
};

export type HealthRating = "Good" | "Attention" | "Replace";

export type Healthcard = {
  brakes: HealthRating;
  tires: HealthRating;
  battery: HealthRating;
  fluids: HealthRating;
  remarks: string;
};

export type OrderNote = {
  id: string;
  text: string;
  author: string;
  time: string;
};

export type ActivityEntry = {
  id: string;
  action: string;
  actor: string;
  time: string;
};

export type JobOrderItem = {
  id: string;
  column: StageId;
  name: string;
  plate: string;
  orderNumber: string;
  invoiceNumber?: string;
  externalInvoiceId?: string;
  vehicle: string;
  fuelType: FuelType;
  customerName: string;
  customerTier?: CustomerTier;
  phone: string;
  billTo?: {
    name: string;
    tier?: CustomerTier;
  };
  statusText: string;
  statusTone: StatusBadgeTone;
  tags: CardTag[];
  tasks: ChecklistTask[];
  assignees: string[];
  amount: number;
  advancePaid?: number;
  isCredit?: boolean;
  healthcard?: Healthcard;
  notes?: OrderNote[];
  activityLog?: ActivityEntry[];
  createdAgo: string;
  createdBy: string;
};

export type StageColumn = {
  id: StageId;
  name: string;
  dotClass: string;
  subtitle: string;
  allowAdd?: boolean;
};

export const TECHNICIANS: Record<string, Technician> = {
  AD: {
    id: "AD",
    initials: "AD",
    name: "Alex Dizon",
    colorClass: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  },
  RS: {
    id: "RS",
    initials: "RS",
    name: "Rico Salazar",
    colorClass: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  },
  JC: {
    id: "JC",
    initials: "JC",
    name: "Joel Cruz",
    colorClass: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300",
  },
  DU: {
    id: "DU",
    initials: "DU",
    name: "Danilo Uy",
    colorClass: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
  },
  ML: {
    id: "ML",
    initials: "ML",
    name: "Marco Lim",
    colorClass: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
  },
};

export const STAGES: StageColumn[] = [
  {
    id: "open",
    name: "Open",
    dotClass: "bg-[#5075e3]",
    subtitle: "Vehicle Received",
    allowAdd: true,
  },
  {
    id: "wip",
    name: "WIP",
    dotClass: "bg-[#e8952f]",
    subtitle: "In Progress",
  },
  {
    id: "ready",
    name: "Ready",
    dotClass: "bg-[#3f8cf3]",
    subtitle: "Vehicle Ready",
  },
  {
    id: "payment_due",
    name: "Payment Due",
    dotClass: "bg-[#d83e3a]",
    subtitle: "Outstanding",
  },
  {
    id: "completed",
    name: "Completed",
    dotClass: "bg-[#12926f]",
    subtitle: "Collected",
  },
];

export const INITIAL_JOB_ORDERS: JobOrderItem[] = [
  // Open (6)
  {
    id: "job-1042",
    column: "open",
    name: "AAY 9021 - Hyundai Accent",
    plate: "AAY 9021",
    orderNumber: "#1042",
    vehicle: "Hyundai Accent",
    fuelType: "Petrol",
    customerName: "Liza Aquino",
    phone: "921 334 7809",
    statusText: "2h 12m Late",
    statusTone: "late",
    tags: [],
    tasks: [
      { id: "t-1", title: "Initial diagnostic scan", done: false },
      { id: "t-2", title: "Engine oil & filter change", done: false },
    ],
    assignees: [],
    amount: 2650,
    createdAgo: "2h 59m ago",
    createdBy: "Ben Torres",
  },
  {
    id: "job-1041",
    column: "open",
    name: "NDT 7730 - Toyota Innova",
    plate: "NDT 7730",
    orderNumber: "#1041",
    vehicle: "Toyota Innova",
    fuelType: "Petrol",
    customerName: "Paolo Reyes",
    phone: "915 772 9013",
    statusText: "2h 1m Late",
    statusTone: "late",
    tags: [
      { label: "Inspection Due", tone: "warning", icon: "inspection" },
      { label: "Priority", tone: "neutral", icon: "priority" },
    ],
    tasks: [
      { id: "t-1", title: "Multi-point safety inspection", done: false },
      { id: "t-2", title: "Brake pad measurement", done: false },
    ],
    assignees: ["AD"],
    amount: 5600,
    createdAgo: "3h 3m ago",
    createdBy: "Lea Marquez",
  },
  {
    id: "job-1043",
    column: "open",
    name: "NAB 7765 - Toyota Wigo",
    plate: "NAB 7765",
    orderNumber: "#1043",
    vehicle: "Toyota Wigo",
    fuelType: "Petrol",
    customerName: "Marco Villanueva",
    phone: "917 440 1852",
    statusText: "1h 50m Late",
    statusTone: "late",
    tags: [],
    tasks: [{ id: "t-1", title: "A/C cabin filter & recharge", done: false }],
    assignees: ["RS"],
    amount: 1950,
    createdAgo: "2h 35m ago",
    createdBy: "Ben Torres",
  },
  {
    id: "job-1044",
    column: "open",
    name: "XBC 4190 - Honda City",
    plate: "XBC 4190",
    orderNumber: "#1044",
    vehicle: "Honda City",
    fuelType: "Petrol",
    customerName: "Clarisse Ong",
    phone: "918 612 3340",
    statusText: "1h 15m Late",
    statusTone: "late",
    tags: [{ label: "Priority", tone: "neutral", icon: "priority" }],
    tasks: [{ id: "t-1", title: "Wheel alignment & balancing", done: false }],
    assignees: [],
    amount: 2200,
    createdAgo: "1h 50m ago",
    createdBy: "Lea Marquez",
  },
  {
    id: "job-1045",
    column: "open",
    name: "ZAA 8821 - Ford Ranger",
    plate: "ZAA 8821",
    orderNumber: "#1045",
    vehicle: "Ford Ranger",
    fuelType: "Diesel",
    customerName: "Metro Fleet Logistics",
    customerTier: "Fleet",
    phone: "917 300 8800",
    statusText: "45m Late",
    statusTone: "late",
    tags: [{ label: "Inspection Due", tone: "warning", icon: "inspection" }],
    tasks: [{ id: "t-1", title: "20,000km PMS", done: false }],
    assignees: ["JC"],
    amount: 6400,
    createdAgo: "1h 10m ago",
    createdBy: "Rey Santos",
  },
  {
    id: "job-1046",
    column: "open",
    name: "NDO 3319 - Kia Soluto",
    plate: "NDO 3319",
    orderNumber: "#1046",
    vehicle: "Kia Soluto",
    fuelType: "Petrol",
    customerName: "Denise Bautista",
    phone: "920 518 9024",
    statusText: "20m Late",
    statusTone: "late",
    tags: [],
    tasks: [{ id: "t-1", title: "Battery & alternator check", done: false }],
    assignees: [],
    amount: 1450,
    createdAgo: "48m ago",
    createdBy: "Ben Torres",
  },

  // WIP (2)
  {
    id: "job-1036",
    column: "wip",
    name: "NBC 1234 - Toyota Vios",
    plate: "NBC 1234",
    orderNumber: "#1036",
    vehicle: "Toyota Vios",
    fuelType: "Petrol",
    customerName: "Juan Dela Cruz",
    customerTier: "VIP",
    phone: "917 555 0142",
    statusText: "2h 44m Late",
    statusTone: "late",
    tags: [{ label: "Repeat Visit", tone: "neutral", icon: "repeat" }],
    tasks: [
      { id: "t-1", title: "Throttle body cleaning", done: true },
      { id: "t-2", title: "Spark plug replacement", done: false },
      { id: "t-3", title: "Fuel injector flush", done: false },
    ],
    assignees: ["RS", "JC", "AD", "DU", "ML"],
    amount: 5400,
    advancePaid: 2000,
    createdAgo: "3h 24m ago",
    createdBy: "Ben Torres",
  },
  {
    id: "job-1039",
    column: "wip",
    name: "ZTX 5547 - Mitsubishi Mirage G4",
    plate: "ZTX 5547",
    orderNumber: "#1039",
    vehicle: "Mitsubishi Mirage G4",
    fuelType: "Petrol",
    customerName: "Grace Tan",
    phone: "918 557 3390",
    statusText: "2h 37m Late",
    statusTone: "late",
    tags: [{ label: "Road Test", tone: "warning", icon: "road_test" }],
    tasks: [{ id: "t-1", title: "Suspension noise road test & torque check", done: false }],
    assignees: ["RS"],
    amount: 5800,
    createdAgo: "3h 7m ago",
    createdBy: "Ben Torres",
  },

  // Ready (4)
  {
    id: "job-1027",
    column: "ready",
    name: "DXL 2234 - Isuzu mu-X",
    plate: "DXL 2234",
    orderNumber: "#1027",
    vehicle: "Isuzu mu-X",
    fuelType: "Diesel",
    customerName: "Bea Navarro",
    phone: "917 882 4410",
    statusText: "Waiting 2d",
    statusTone: "waiting",
    tags: [],
    tasks: [
      { id: "t-1", title: "Diesel fuel filter replacement", done: true },
      { id: "t-2", title: "Final QC & wash", done: true },
    ],
    assignees: ["AD"],
    amount: 4200,
    createdAgo: "2 days 8h ago",
    createdBy: "Ben Torres",
  },
  {
    id: "job-1035",
    column: "ready",
    name: "NEX 1180 - Suzuki Ertiga",
    plate: "NEX 1180",
    orderNumber: "#1035",
    vehicle: "Suzuki Ertiga",
    fuelType: "Petrol",
    customerName: "Rafael Bautista",
    phone: "917 990 1245",
    statusText: "Waiting 3h 8m",
    statusTone: "waiting",
    tags: [],
    tasks: [{ id: "t-1", title: "Tire rotation & nitrogen fill", done: true }],
    assignees: ["DU"],
    amount: 800,
    createdAgo: "3h 41m ago",
    createdBy: "Lea Marquez",
  },
  {
    id: "job-1033",
    column: "ready",
    name: "ABK 5821 - Mitsubishi Montero Sport",
    plate: "ABK 5821",
    orderNumber: "#1033",
    vehicle: "Mitsubishi Montero Sport",
    fuelType: "Diesel",
    customerName: "Maria Santos",
    customerTier: "Premium",
    phone: "918 220 4471",
    statusText: "Waiting 3h",
    statusTone: "waiting",
    tags: [{ label: "Warranty", tone: "info", icon: "warranty" }],
    tasks: [{ id: "t-1", title: "EGR valve warranty cleaning", done: true }],
    assignees: ["AD"],
    amount: 3650,
    createdAgo: "5h 12m ago",
    createdBy: "Rey Santos",
  },
  {
    id: "job-1034",
    column: "ready",
    name: "VAB 6092 - Nissan Almera",
    plate: "VAB 6092",
    orderNumber: "#1034",
    vehicle: "Nissan Almera",
    fuelType: "Petrol",
    customerName: "Kevin Soriano",
    phone: "916 704 2219",
    statusText: "Waiting 1h",
    statusTone: "waiting",
    tags: [],
    tasks: [{ id: "t-1", title: "Front wiper & headlight polish", done: true }],
    assignees: ["DU"],
    amount: 1650,
    createdAgo: "4h 5m ago",
    createdBy: "Lea Marquez",
  },

  // Payment Due (2 -> ₱5,000 Outstanding)
  {
    id: "job-1024",
    column: "payment_due",
    name: "NFL 2114 - Isuzu D-Max",
    plate: "NFL 2114",
    orderNumber: "#1024",
    invoiceNumber: "INV-204102",
    vehicle: "Isuzu D-Max",
    fuelType: "Diesel",
    customerName: "Metro Fleet Logistics",
    customerTier: "Fleet",
    phone: "917 300 8800",
    statusText: "Invoiced 4d",
    statusTone: "invoiced",
    tags: [{ label: "Counter Sale", tone: "info", icon: "counter_sale" }],
    tasks: [{ id: "t-1", title: "Fleet safety check", done: true }],
    assignees: ["RS"],
    amount: 800,
    isCredit: true,
    createdAgo: "4 days ago",
    createdBy: "Ben Torres",
  },
  {
    id: "job-1030",
    column: "payment_due",
    name: "DAQ 6612 - Nissan Navara",
    plate: "DAQ 6612",
    orderNumber: "#1030",
    invoiceNumber: "INV-204215",
    externalInvoiceId: "EXT-884120",
    vehicle: "Nissan Navara",
    fuelType: "Diesel",
    customerName: "Carla Mendoza",
    phone: "927 118 3046",
    billTo: {
      name: "Metro Fleet Logistics",
      tier: "Corporate",
    },
    statusText: "Invoiced 3h",
    statusTone: "invoiced",
    tags: [
      { label: "Insurance", tone: "neutral", icon: "insurance" },
      { label: "Priority", tone: "neutral", icon: "priority" },
    ],
    tasks: [{ id: "t-1", title: "Rear bumper & sensor calibration", done: true }],
    assignees: ["JC"],
    amount: 4200,
    advancePaid: 1500,
    createdAgo: "5h 3m ago",
    createdBy: "Ben Torres",
  },

  // Completed (5 -> ₱18,590 Collected)
  {
    id: "job-1021",
    column: "completed",
    name: "NFL 1037 - Toyota Hilux",
    plate: "NFL 1037",
    orderNumber: "#1021",
    invoiceNumber: "INV-203801",
    externalInvoiceId: "EXT-881209",
    vehicle: "Toyota Hilux",
    fuelType: "Diesel",
    customerName: "Metro Fleet Logistics",
    customerTier: "Fleet",
    phone: "917 300 8800",
    statusText: "Paid 10:33 AM",
    statusTone: "paid",
    tags: [],
    tasks: [{ id: "t-1", title: "40,000km heavy PMS", done: true }],
    assignees: ["JC"],
    amount: 4890,
    isCredit: true,
    createdAgo: "1 day 8h ago",
    createdBy: "Rey Santos",
  },
  {
    id: "job-1022",
    column: "completed",
    name: "NCQ 8823 - Toyota Hilux",
    plate: "NCQ 8823",
    orderNumber: "#1022",
    invoiceNumber: "INV-2039",
    vehicle: "Toyota Hilux",
    fuelType: "Diesel",
    customerName: "Miguel Lim",
    phone: "917 662 0481",
    statusText: "Paid 8:18 AM",
    statusTone: "paid",
    tags: [],
    tasks: [{ id: "t-1", title: "Brake fluid flush & pad service", done: true }],
    assignees: ["JC"],
    amount: 4200,
    createdAgo: "4h 23m ago",
    createdBy: "Rey Santos",
  },
  {
    id: "job-1020",
    column: "completed",
    name: "PQR 3109 - Honda BR-V",
    plate: "PQR 3109",
    orderNumber: "#1020",
    invoiceNumber: "INV-2037",
    vehicle: "Honda BR-V",
    fuelType: "Petrol",
    customerName: "Patricia Cruz",
    phone: "915 208 7734",
    statusText: "Paid 7:56 AM",
    statusTone: "paid",
    tags: [],
    tasks: [{ id: "t-1", title: "CVT fluid change", done: true }],
    assignees: ["RS"],
    amount: 3200,
    createdAgo: "6h 15m ago",
    createdBy: "Ben Torres",
  },
  {
    id: "job-1019",
    column: "completed",
    name: "UIO 4412 - Mazda CX-5",
    plate: "UIO 4412",
    orderNumber: "#1019",
    invoiceNumber: "INV-2036",
    vehicle: "Mazda CX-5",
    fuelType: "Petrol",
    customerName: "Victor Sy",
    customerTier: "VIP",
    phone: "917 812 9901",
    statusText: "Paid Yesterday",
    statusTone: "paid",
    tags: [],
    tasks: [{ id: "t-1", title: "Full synthetic oil & filter", done: true }],
    assignees: ["AD"],
    amount: 3800,
    createdAgo: "1 day 2h ago",
    createdBy: "Lea Marquez",
  },
  {
    id: "job-1018",
    column: "completed",
    name: "KLM 9084 - Suzuki Jimny",
    plate: "KLM 9084",
    orderNumber: "#1018",
    invoiceNumber: "INV-2035",
    vehicle: "Suzuki Jimny",
    fuelType: "Petrol",
    customerName: "Hannah Go",
    phone: "919 332 4500",
    statusText: "Paid Yesterday",
    statusTone: "paid",
    tags: [],
    tasks: [{ id: "t-1", title: "Underchassis wash & inspection", done: true }],
    assignees: ["DU"],
    amount: 2500,
    createdAgo: "1 day 5h ago",
    createdBy: "Rey Santos",
  },
];
