import { addDays, startOfDay } from "date-fns";

export type Owner = {
  id: string;
  name: string;
  avatar: string;
};

export type Channel = "email" | "call" | "document" | "payment";

export type Stage = {
  id: string;
  name: string;
  dot: string;
};

export type Lead = {
  id: string;
  name: string;
  column: string;
  description: string;
  value: number;
  channel: Channel;
  owner: string;
  due: Date;
};

export const owners: Owner[] = [
  { id: "o1", name: "Grace Miller", avatar: "https://i.pravatar.cc/80?img=49" },
  { id: "o2", name: "Owen Carter", avatar: "https://i.pravatar.cc/80?img=13" },
  { id: "o3", name: "Lina Haddad", avatar: "https://i.pravatar.cc/80?img=20" },
  { id: "o4", name: "Tomás Ruiz", avatar: "https://i.pravatar.cc/80?img=67" },
  { id: "o5", name: "Ivy Nguyen", avatar: "https://i.pravatar.cc/80?img=31" },
];

export const CURRENT_USER = "o1";

export const stages: Stage[] = [
  { id: "contacted", name: "Contacted", dot: "bg-chart-1" },
  { id: "drafting", name: "Drafting", dot: "bg-chart-2" },
  { id: "proposal", name: "Proposal", dot: "bg-chart-4" },
  { id: "closed", name: "Closed", dot: "bg-primary" },
];

type Seed = Omit<Lead, "due"> & { dueIn: number };

const seeds: Seed[] = [
  { id: "l1", name: "Northwind Logistics", column: "contacted", description: "Fleet tracking dashboard for 400 vehicles", value: 420000, channel: "email", owner: "o1", dueIn: -2 },
  { id: "l2", name: "Brightside Clinics", column: "contacted", description: "Patient booking portal across twelve locations", value: 365000, channel: "call", owner: "o2", dueIn: 5 },
  { id: "l3", name: "Harbor & Co", column: "contacted", description: "Internal knowledge base and search", value: 208000, channel: "email", owner: "o3", dueIn: 12 },
  { id: "l4", name: "Pinecrest Schools", column: "drafting", description: "Parent app with grades and messaging", value: 54000, channel: "document", owner: "o4", dueIn: 3 },
  { id: "l5", name: "Lumen Energy", column: "drafting", description: "Usage analytics for residential customers", value: 38000, channel: "email", owner: "o1", dueIn: 9 },
  { id: "l6", name: "Atlas Fitness", column: "drafting", description: "Membership checkout and class schedule", value: 29000, channel: "call", owner: "o5", dueIn: -1 },
  { id: "l7", name: "Meridian Travel", column: "proposal", description: "Streamlined booking flow with saved trips", value: 512000, channel: "payment", owner: "o3", dueIn: -4 },
  { id: "l8", name: "Fieldnote Studio", column: "proposal", description: "Client portal for creative approvals", value: 146000, channel: "document", owner: "o2", dueIn: 7 },
  { id: "l9", name: "Copperleaf Bank", column: "proposal", description: "Onboarding redesign for business accounts", value: 280000, channel: "call", owner: "o1", dueIn: 14 },
  { id: "l10", name: "Kestrel Media", column: "closed", description: "Newsroom CMS migration and training", value: 96000, channel: "document", owner: "o4", dueIn: -10 },
  { id: "l11", name: "Oakline Realty", column: "closed", description: "Listings app with saved searches", value: 74000, channel: "email", owner: "o5", dueIn: -6 },
  { id: "l12", name: "Sable Coffee", column: "closed", description: "Loyalty program and mobile ordering", value: 41000, channel: "payment", owner: "o2", dueIn: -14 },
  { id: "l13", name: "Vantage Health", column: "closed", description: "Care team scheduling tool", value: 58000, channel: "call", owner: "o3", dueIn: -3 },
  { id: "l14", name: "Quillon Legal", column: "closed", description: "Document review workspace", value: 33000, channel: "document", owner: "o1", dueIn: -20 },
  { id: "l15", name: "Riverbend Foods", column: "closed", description: "Wholesale ordering portal", value: 27000, channel: "email", owner: "o4", dueIn: -8 },
  { id: "l16", name: "Tidewater Labs", column: "closed", description: "Lab results viewer for researchers", value: 31000, channel: "payment", owner: "o5", dueIn: -2 },
  { id: "l17", name: "Juniper Events", column: "closed", description: "Ticketing and check in system", value: 22000, channel: "call", owner: "o2", dueIn: -12 },
];

export function createLeads(now = new Date()): Lead[] {
  const today = startOfDay(now);
  return seeds.map(({ dueIn, ...lead }) => ({
    ...lead,
    due: addDays(today, dueIn),
  }));
}
