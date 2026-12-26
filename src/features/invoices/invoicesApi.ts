import { collection, assertAcknowledged, readList } from "../../lib/blocks/data";

export type InvoiceStatus = "Unpaid" | "Paid";

export type Invoice = {
  itemId?: string;
  number?: string;
  jobId?: string;
  jobTitle?: string;
  customerId?: string;
  customerName?: string;
  labourHours?: number;
  hourlyRate?: number;
  subtotal?: number;
  taxRate?: number;
  taxAmount?: number;
  total?: number;
  status?: InvoiceStatus | string;
  invoiceDate?: string;
  paidOn?: string;
  paidByName?: string;
  createdByName?: string;
};

export type InvoiceLine = {
  itemId?: string;
  invoiceId?: string;
  description?: string;
  quantity?: number;
  unitPrice?: number;
  position?: number;
};

export const DEFAULT_HOURLY_RATE = 45;
export const DEFAULT_TAX_RATE = 20;

const invoices = collection("Invoice", [
  "number", "jobId", "jobTitle", "customerId", "customerName", "labourHours", "hourlyRate",
  "subtotal", "taxRate", "taxAmount", "total", "status", "invoiceDate", "paidOn", "paidByName", "createdByName"
]);
const lines = collection("InvoiceLine", ["invoiceId", "description", "quantity", "unitPrice", "position"]);

export async function listInvoices(): Promise<Invoice[]> {
  const result = readList<Invoice>(await invoices.list({ pageNo: 1, pageSize: 1000 }), "getInvoices");
  return [...result.items].sort((a, b) => new Date(b.invoiceDate ?? 0).getTime() - new Date(a.invoiceDate ?? 0).getTime());
}

export async function getInvoice(itemId: string): Promise<Invoice | undefined> {
  return readList<Invoice>(await invoices.get(itemId), "getInvoices").items[0];
}

export async function listInvoiceLines(invoiceId: string): Promise<InvoiceLine[]> {
  const result = readList<InvoiceLine>(await lines.list({ pageNo: 1, pageSize: 200, filter: { invoiceId } }), "getInvoiceLines");
  return [...result.items].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
}

export async function invoicesForJob(jobId: string): Promise<Invoice[]> {
  const result = readList<Invoice>(await invoices.list({ pageNo: 1, pageSize: 50, filter: { jobId } }), "getInvoices");
  return result.items;
}

/** The next invoice number: INV-1001, INV-1002, ... continuing from the highest existing one. */
export function nextInvoiceNumber(existing: Invoice[]): string {
  let max = 1000;
  for (const invoice of existing) {
    const match = /INV-(\d+)/.exec(invoice.number ?? "");
    if (match) max = Math.max(max, Number(match[1]));
  }
  return `INV-${max + 1}`;
}

export async function createInvoiceWithLines(invoice: Omit<Invoice, "itemId">, invoiceLines: Omit<InvoiceLine, "invoiceId" | "itemId">[]): Promise<string> {
  const response = await invoices.create({ ...invoice, invoiceDate: invoice.invoiceDate || new Date().toISOString() });
  assertAcknowledged(response, "Saving the invoice");
  const created = readList<Invoice>(response, "getInvoices").items[0] ?? readList<Invoice>(response, "getInvoices").items[0];
  const invoiceId = created?.itemId;
  if (!invoiceId) throw new Error("The invoice was saved but could not be read back.");
  await Promise.all(invoiceLines.map((line) => lines.create({ ...line, invoiceId })));
  return invoiceId;
}

export async function setInvoicePaid(itemId: string, paid: boolean, who: string): Promise<void> {
  const payload: Record<string, unknown> = paid
    ? { status: "Paid", paidOn: new Date().toISOString(), paidByName: who }
    : { status: "Unpaid", paidOn: null, paidByName: "" };
  assertAcknowledged(await invoices.update(itemId, payload), "Updating the invoice");
}

export function computeTotals(minutes: number, hourlyRate: number, lineItems: { quantity: number; unitPrice: number }[], taxRate: number) {
  const labour = round2((minutes / 60) * hourlyRate);
  const parts = round2(lineItems.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0));
  const subtotal = round2(labour + parts);
  const taxAmount = round2((subtotal * taxRate) / 100);
  const total = round2(subtotal + taxAmount);
  return { labour, parts, subtotal, taxAmount, total };
}

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function money(value: number | undefined): string {
  return `\u20ac${Number(value ?? 0).toFixed(2)}`;
}
