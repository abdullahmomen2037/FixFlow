import { collection, assertAcknowledged, readList } from "../../lib/blocks/data";
import { blocksClient } from "../../lib/blocks/client";
import { userDisplayName } from "../profile/useCurrentUser";
import { DEFAULT_CHECKLIST } from "./jobsApi";

function dayOffset(days: number, hour = 9, minute = 0): string {
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

function monthAgo(months: number, day = 15): string {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth() - months, day, 12, 0, 0, 0);
  return date.toISOString();
}

function toDate(value: string): string {
  return value.slice(0, 10);
}

type Person = { id: string; name: string };

async function listPeople(): Promise<Person[]> {
  try {
    const response = (await blocksClient.iam.users.list({ pageNo: 1, pageSize: 500 })) as Record<string, unknown>;
    const data = response.data as Record<string, unknown> | undefined;
    const raw = (Array.isArray(data) ? data : Array.isArray(data?.items) ? (data!.items as unknown[]) : []) as Record<string, unknown>[];
    return raw.map((user) => ({
      id: String(user.itemId ?? user.userId ?? user.id ?? ""),
      name: userDisplayName(user as never) || String(user.email ?? "")
    })).filter((person) => person.id);
  } catch {
    return [];
  }
}

function techIdFor(name: string, people: Person[]): { id: string; name: string } {
  const match = people.find((person) => person.name.toLowerCase() === name.toLowerCase());
  return match ? { id: match.id, name: match.name } : { id: `sample-${name.toLowerCase().replace(/\s+/g, "-")}`, name };
}

const customers = collection("Customer", ["name", "contactName", "phone", "email", "notes"]);
const sites = collection("Site", ["siteName", "address", "customerId"]);
const equipment = collection("Equipment", ["name", "equipType", "makeModel", "serialNumber", "siteId", "customerId"]);
const parts = collection("Part", ["name", "stockCount", "reorderLevel", "price"]);
const jobs = collection("Job", ["title", "customerId", "customerName", "equipmentId", "equipmentName", "priority", "dueDate", "scheduledStart", "durationMinutes", "technicianId", "technicianName", "status", "doneDate"]);
const checklist = collection("ChecklistItem", ["jobId", "label", "ticked", "position", "tickedByName"]);
const invoices = collection("Invoice", ["number", "jobId", "jobTitle", "customerId", "customerName", "labourHours", "hourlyRate", "subtotal", "taxRate", "taxAmount", "total", "status", "invoiceDate", "paidOn", "paidByName", "createdByName"]);
const invoiceLines = collection("InvoiceLine", ["invoiceId", "description", "quantity", "unitPrice", "position"]);
const hoursEntries = collection("HoursEntry", ["jobId", "minutes", "note", "loggedByName"]);
const partsUsed = collection("PartUsed", ["jobId", "partId", "partName", "quantity", "unitPrice", "addedByName"]);

async function idOf(response: unknown): Promise<string> {
  const record = readList<{ itemId?: string }>(response, "create").items[0];
  return record?.itemId ?? "";
}

/** Seed the sample week once: only when the project has no customers yet. Runs only for a manager/dispatcher
 *  (the roles that may write these records). Returns true when it seeded. */
export async function seedSampleDataOnce(who: string): Promise<boolean> {
  const existing = readList<{ itemId?: string }>(await customers.list({ pageNo: 1, pageSize: 1 }), "getCustomers");
  if (existing.items.length > 0) return false;

  const people = await listPeople();

  const customerRows = [
    { name: "Abbot Facilities", contactName: "Nina Abbot", phone: "020 7946 0101", email: "", notes: "" },
    { name: "Northgate Estates", contactName: "Owen Marsh", phone: "020 7946 0102", email: "", notes: "" },
    { name: "Civic Lifts", contactName: "Priya Shah", phone: "020 7946 0103", email: "", notes: "" },
    { name: "Marlow Cold Store", contactName: "Tom Marlow", phone: "020 7946 0104", email: "", notes: "" },
    { name: "Halden Group", contactName: "Ruth Halden", phone: "020 7946 0105", email: "", notes: "" },
    { name: "Pier 9 Hotel", contactName: "Marco Riva", phone: "020 7946 0106", email: "", notes: "" }
  ];
  const customerIds: string[] = [];
  for (const row of customerRows) {
    const response = await customers.create(row);
    assertAcknowledged(response, "Seeding customers");
    customerIds.push(await idOf(response));
  }

  const siteRows = [
    { customerIdx: 0, siteName: "Head office", address: "12 Aldgate High St, London" },
    { customerIdx: 1, siteName: "Northgate Court", address: "4 Northgate Rd, London" },
    { customerIdx: 2, siteName: "Civic Tower", address: "88 Millbank, London" },
    { customerIdx: 3, siteName: "Cold store", address: "3 Dockside Way, London" },
    { customerIdx: 4, siteName: "Halden works", address: "19 River Lane, London" },
    { customerIdx: 5, siteName: "Pier 9 Hotel", address: "9 The Pier, London" },
    { customerIdx: 1, siteName: "Northgate Annex", address: "6 Northgate Rd, London" }
  ];
  const siteIdsByCustomer: Record<number, string[]> = {};
  for (const row of siteRows) {
    const response = await sites.create({ siteName: row.siteName, address: row.address, customerId: customerIds[row.customerIdx] });
    assertAcknowledged(response, "Seeding sites");
    const id = await idOf(response);
    (siteIdsByCustomer[row.customerIdx] = siteIdsByCustomer[row.customerIdx] ?? []).push(id);
  }

  const equipRows = [
    { customerIdx: 0, name: "Rooftop AC unit 1", equipType: "Air conditioner", makeModel: "Daikin RA-90", serialNumber: "AC-1001" },
    { customerIdx: 0, name: "Rooftop AC unit 2", equipType: "Air conditioner", makeModel: "Daikin RA-90", serialNumber: "AC-1002" },
    { customerIdx: 1, name: "Passenger lift", equipType: "Lift", makeModel: "Otis Gen2", serialNumber: "LF-2001" },
    { customerIdx: 2, name: "Civic lift 2", equipType: "Lift", makeModel: "Kone MonoSpace", serialNumber: "LF-2002" },
    { customerIdx: 3, name: "Cold store generator", equipType: "Generator", makeModel: "Caterpillar C15", serialNumber: "GN-3001" },
    { customerIdx: 4, name: "Standby generator", equipType: "Generator", makeModel: "Perkins 1104", serialNumber: "GN-3002" },
    { customerIdx: 5, name: "Split AC, lobby", equipType: "Air conditioner", makeModel: "Mitsubishi MSZ", serialNumber: "AC-1003" }
  ];
  const equipRowsOut: { id: string; customerIdx: number; name: string }[] = [];
  for (const row of equipRows) {
    const siteId = siteIdsByCustomer[row.customerIdx]?.[0] ?? "";
    const response = await equipment.create({
      name: row.name, equipType: row.equipType, makeModel: row.makeModel, serialNumber: row.serialNumber,
      siteId, customerId: customerIds[row.customerIdx]
    });
    assertAcknowledged(response, "Seeding equipment");
    equipRowsOut.push({ id: await idOf(response), customerIdx: row.customerIdx, name: row.name });
  }

  const partRows = [
    { name: "Filter drier", stockCount: 12, reorderLevel: 4, price: 18.5 },
    { name: "Capacitor 45uF", stockCount: 3, reorderLevel: 4, price: 9.0 },
    { name: "Contactor 24V", stockCount: 2, reorderLevel: 3, price: 22.0 },
    { name: "Lift door sensor", stockCount: 6, reorderLevel: 2, price: 64.0 },
    { name: "Generator air filter", stockCount: 1, reorderLevel: 2, price: 31.4 },
    { name: "Thermostat", stockCount: 8, reorderLevel: 3, price: 45.0 },
    { name: "Fan motor", stockCount: 5, reorderLevel: 2, price: 88.0 },
    { name: "Refrigerant R32 (kg)", stockCount: 20, reorderLevel: 8, price: 26.0 }
  ];
  const partIds: string[] = [];
  for (const row of partRows) {
    const response = await parts.create(row);
    assertAcknowledged(response, "Seeding parts");
    partIds.push(await idOf(response));
  }

  const sam = techIdFor("Sam Pike", people);
  const ada = techIdFor("Ada Nunes", people);
  const ray = techIdFor("Ray Okoro", people);

  type JobSeed = {
    title: string; customerIdx: number; equipIdx?: number; priority: string; status: string;
    dueOffset: number; startOffset: number; startHour: number; tech?: { id: string; name: string };
    durationMinutes?: number; doneOffset?: number;
  };
  const jobSeeds: JobSeed[] = [
    { title: "Split unit icing over", customerIdx: 1, equipIdx: 2, priority: "Urgent", status: "Assigned", dueOffset: -3, startOffset: 0, startHour: 9, tech: sam },
    { title: "Lift 2 door sensor fault", customerIdx: 2, equipIdx: 3, priority: "Urgent", status: "In progress", dueOffset: -2, startOffset: 0, startHour: 10, tech: ada },
    { title: "Generator won't hold load", customerIdx: 3, equipIdx: 4, priority: "Normal", status: "Waiting for parts", dueOffset: -1, startOffset: -1, startHour: 11, tech: ray },
    { title: "Quarterly AC service, rooftop units", customerIdx: 0, equipIdx: 0, priority: "Normal", status: "New", dueOffset: 1, startOffset: 1, startHour: 9 },
    { title: "Lift 3 annual inspection", customerIdx: 2, equipIdx: 3, priority: "Low", status: "New", dueOffset: 3, startOffset: 3, startHour: 14 },
    { title: "Standby generator test", customerIdx: 4, equipIdx: 5, priority: "Normal", status: "Assigned", dueOffset: 0, startOffset: 0, startHour: 13, tech: ray },
    { title: "Lobby AC no cooling", customerIdx: 5, equipIdx: 6, priority: "Urgent", status: "In progress", dueOffset: 0, startOffset: 0, startHour: 9, tech: sam },
    { title: "Rooftop AC unit 2 noisy", customerIdx: 0, equipIdx: 1, priority: "Normal", status: "Done", dueOffset: -5, startOffset: -5, startHour: 9, tech: ada, doneOffset: -5 },
    { title: "Cold store door seal service", customerIdx: 3, equipIdx: 4, priority: "Low", status: "Done", dueOffset: -12, startOffset: -12, startHour: 10, tech: ray, doneOffset: -12 },
    { title: "Passenger lift service", customerIdx: 1, equipIdx: 2, priority: "Normal", status: "Invoiced", dueOffset: -20, startOffset: -20, startHour: 9, tech: sam, doneOffset: -20 },
    { title: "Generator fuel line repair", customerIdx: 4, equipIdx: 5, priority: "Normal", status: "Invoiced", dueOffset: -45, startOffset: -45, startHour: 11, tech: ada, doneOffset: -45 },
    { title: "Annual AC safety check", customerIdx: 5, equipIdx: 6, priority: "Low", status: "New", dueOffset: 5, startOffset: 5, startHour: 15 }
  ];

  const createdJobs: { id: string; seed: JobSeed; customerName: string; equipmentName: string }[] = [];
  for (const seed of jobSeeds) {
    const equip = seed.equipIdx !== undefined ? equipRowsOut[seed.equipIdx] : undefined;
    const response = await jobs.create({
      title: seed.title,
      customerId: customerIds[seed.customerIdx],
      customerName: customerRows[seed.customerIdx]!.name,
      equipmentId: equip?.id ?? "",
      equipmentName: equip?.name ?? "",
      priority: seed.priority,
      dueDate: toDate(dayOffset(seed.dueOffset)),
      scheduledStart: dayOffset(seed.startOffset, seed.startHour, 0),
      durationMinutes: seed.durationMinutes ?? 60,
      technicianId: seed.tech?.id ?? "",
      technicianName: seed.tech?.name ?? "",
      status: seed.status,
      doneDate: seed.doneOffset !== undefined ? dayOffset(seed.doneOffset, 16, 0) : ""
    });
    assertAcknowledged(response, "Seeding jobs");
    const id = await idOf(response);
    createdJobs.push({ id, seed, customerName: customerRows[seed.customerIdx]!.name, equipmentName: equip?.name ?? "" });
    for (let position = 0; position < DEFAULT_CHECKLIST.length; position += 1) {
      const done = seed.status === "Done" || seed.status === "Invoiced";
      await checklist.create({ jobId: id, label: DEFAULT_CHECKLIST[position], ticked: done, position, tickedByName: done ? seed.tech?.name ?? "" : "" });
    }
  }

  const doneJobs = createdJobs.filter((job) => job.seed.status === "Done" || job.seed.status === "Invoiced");

  const invoiceSeeds = [
    { jobIdx: 9, monthsAgo: 4, paid: true, minutes: 120, part: { partIdx: 3, qty: 1 } },
    { jobIdx: 10, monthsAgo: 2, paid: true, minutes: 90, part: { partIdx: 4, qty: 1 } },
    { jobIdx: 0, monthsAgo: 0, paid: false, minutes: 60, part: { partIdx: 0, qty: 2 } }
  ];
  const invoiceJobs = createdJobs.filter((job) => job.seed.status === "Invoiced");
  let numberSeq = 1001;
  for (const seed of invoiceSeeds) {
    const target = invoiceJobs[seed.jobIdx % invoiceJobs.length] ?? doneJobs[0] ?? createdJobs[seed.jobIdx];
    if (!target) continue;
    const labour = (seed.minutes / 60) * 45;
    const partPrice = partRows[seed.part.partIdx]!.price;
    const partsTotal = seed.part.qty * partPrice;
    const subtotal = round2(labour + partsTotal);
    const taxAmount = round2(subtotal * 0.2);
    const total = round2(subtotal + taxAmount);
    const invoiceDate = monthAgo(seed.monthsAgo, seed.monthsAgo === 0 ? Math.min(20, new Date().getDate()) : 15);
    const response = await invoices.create({
      number: `INV-${numberSeq}`, jobId: target.id, jobTitle: target.seed.title,
      customerId: customerIds[target.seed.customerIdx], customerName: target.customerName,
      labourHours: Number((seed.minutes / 60).toFixed(2)), hourlyRate: 45, subtotal,
      taxRate: 20, taxAmount, total,
      status: seed.paid ? "Paid" : "Unpaid",
      invoiceDate, paidOn: seed.paid ? invoiceDate : "",
      paidByName: seed.paid ? "Mira Hald" : "", createdByName: "Jo Vance"
    });
    assertAcknowledged(response, "Seeding invoices");
    const invoiceId = await idOf(response);
    numberSeq += 1;
    await invoiceLines.create({ invoiceId, description: "Labour", quantity: Number((seed.minutes / 60).toFixed(2)), unitPrice: 45, position: 0 });
    await invoiceLines.create({ invoiceId, description: partRows[seed.part.partIdx]!.name, quantity: seed.part.qty, unitPrice: partPrice, position: 1 });
    await hoursEntries.create({ jobId: target.id, minutes: seed.minutes, note: "On site", loggedByName: target.seed.tech?.name ?? who });
    await partsUsed.create({
      jobId: target.id, partId: partIds[seed.part.partIdx]!, partName: partRows[seed.part.partIdx]!.name,
      quantity: seed.part.qty, unitPrice: partPrice, addedByName: target.seed.tech?.name ?? who
    });
  }

  return true;
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
