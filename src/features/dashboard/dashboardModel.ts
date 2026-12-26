export type DashboardRange = "week" | "month" | "lastMonth" | "custom";

export type DateRange = { from: Date; to: Date };

export type JobLike = {
  itemId?: string;
  title?: string;
  customerName?: string;
  technicianId?: string;
  technicianName?: string;
  status?: string;
  dueDate?: string;
  createdAt?: string;
  doneDate?: string;
};

export type InvoiceLike = {
  total?: number;
  status?: string;
  invoiceDate?: string;
};

const DAY = 86_400_000;

function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function endOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(23, 59, 59, 999);
  return copy;
}

export function resolveRange(range: DashboardRange, now = new Date(), custom?: { from: string; to: string }): DateRange {
  if (range === "week") {
    const day = now.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    const from = startOfDay(new Date(now.getTime() + diff * DAY));
    return { from, to: endOfDay(now) };
  }
  if (range === "month" || range === "custom" && !custom) {
    if (range === "month") {
      const from = new Date(now.getFullYear(), now.getMonth(), 1);
      return { from: startOfDay(from), to: endOfDay(now) };
    }
  }
  if (range === "lastMonth") {
    const from = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const to = new Date(now.getFullYear(), now.getMonth(), 0);
    return { from: startOfDay(from), to: endOfDay(to) };
  }
  if (range === "custom" && custom) {
    return { from: startOfDay(new Date(`${custom.from}T00:00:00`)), to: endOfDay(new Date(`${custom.to}T00:00:00`)) };
  }
  const from = new Date(now.getFullYear(), now.getMonth(), 1);
  return { from: startOfDay(from), to: endOfDay(now) };
}

function inRange(value: string | undefined, range: DateRange): boolean {
  if (!value) return false;
  const date = new Date(value);
  return date >= range.from && date <= range.to;
}

const CLOSED = new Set(["Done", "Invoiced"]);

export type MonthBucket = { label: string; amount: number; heightPercent: number };
export type TechBucket = { name: string; count: number; widthPercent: number };

export type DashboardModel = {
  openJobs: number;
  overdueJobs: number;
  overdue: JobLike[];
  avgFinishDays: string;
  revenue: number;
  months: MonthBucket[];
  techs: TechBucket[];
  isEmpty: boolean;
};

export function buildDashboardModel(jobs: JobLike[], invoices: InvoiceLike[], range: DateRange, now = new Date()): DashboardModel {
  const today = endOfDay(now);
  const openJobs = jobs.filter((job) => !CLOSED.has(job.status ?? "")).length;
  const overdue = jobs
    .filter((job) => !CLOSED.has(job.status ?? "") && job.dueDate && new Date(job.dueDate) < today)
    .sort((a, b) => new Date(a.dueDate ?? 0).getTime() - new Date(b.dueDate ?? 0).getTime());
  const overdueJobs = overdue.length;

  const done = jobs.filter((job) => job.status === "Done" && inRange(job.doneDate, range) && job.createdAt && job.doneDate);
  const avgDays = done.length === 0 ? 0 : done.reduce((sum, job) => sum + (new Date(job.doneDate!).getTime() - new Date(job.createdAt!).getTime()) / DAY, 0) / done.length;

  const revenue = invoices
    .filter((invoice) => invoice.status === "Paid" && inRange(invoice.invoiceDate, range))
    .reduce((sum, invoice) => sum + Number(invoice.total ?? 0), 0);

  const months = lastSixMonths(invoices, now);

  const techCounts = new Map<string, { name: string; count: number }>();
  for (const job of jobs) {
    const key = job.technicianId || "__unassigned";
    const name = job.technicianId ? job.technicianName || "Technician" : "Unassigned";
    const entry = techCounts.get(key) ?? { name, count: 0 };
    entry.count += 1;
    techCounts.set(key, entry);
  }
  const named = [...techCounts.entries()].filter(([key]) => key !== "__unassigned").map(([, v]) => v).sort((a, b) => b.count - a.count);
  const unassigned = techCounts.get("__unassigned");
  const allTechs = unassigned ? [...named, unassigned] : named;
  const maxCount = Math.max(1, ...allTechs.map((entry) => entry.count));
  const techs: TechBucket[] = allTechs.map((entry) => ({ name: entry.name, count: entry.count, widthPercent: Math.round((entry.count / maxCount) * 100) }));

  return {
    openJobs,
    overdueJobs,
    overdue: overdue.slice(0, 8),
    avgFinishDays: avgDays.toFixed(1),
    revenue,
    months,
    techs,
    isEmpty: jobs.length === 0 && invoices.length === 0
  };
}

export function lastSixMonths(invoices: InvoiceLike[], now = new Date()): MonthBucket[] {
  const buckets: { label: string; amount: number }[] = [];
  for (let i = 5; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({ label: date.toLocaleDateString("en-GB", { month: "short" }), amount: 0 });
  }
  const firstMonth = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  for (const invoice of invoices) {
    if (invoice.status !== "Paid" || !invoice.invoiceDate) continue;
    const date = new Date(invoice.invoiceDate);
    if (date < firstMonth) continue;
    const index = (date.getFullYear() - firstMonth.getFullYear()) * 12 + (date.getMonth() - firstMonth.getMonth());
    if (index >= 0 && index < 6) buckets[index]!.amount += Number(invoice.total ?? 0);
  }
  const max = Math.max(1, ...buckets.map((bucket) => bucket.amount));
  return buckets.map((bucket) => ({ ...bucket, heightPercent: Math.round((bucket.amount / max) * 100) }));
}

export function money(value: number): string {
  return `\u20ac${value.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function shortMoney(value: number): string {
  return `\u20ac${value.toLocaleString("en-GB", { maximumFractionDigits: 0 })}`;
}

export function rangeLabel(range: DateRange): string {
  const fmt = (date: Date) => date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  return `${fmt(range.from)} – ${fmt(range.to)}`;
}
