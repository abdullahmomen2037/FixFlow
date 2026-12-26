import { collection, assertAcknowledged, readList } from "../../lib/blocks/data";

export type Customer = {
  itemId?: string;
  name?: string;
  contactName?: string;
  phone?: string;
  email?: string;
  notes?: string;
};

const customers = collection("Customer", ["name", "contactName", "phone", "email", "notes"]);

export async function listCustomers(): Promise<Customer[]> {
  const result = readList<Customer>(await customers.list({ pageNo: 1, pageSize: 1000, sort: { name: 1 } }), "getCustomers");
  return result.items;
}

export async function createCustomer(input: Customer): Promise<void> {
  assertAcknowledged(await customers.create(input), "Saving the customer");
}

export async function updateCustomer(itemId: string, input: Customer): Promise<void> {
  assertAcknowledged(await customers.update(itemId, input), "Saving the customer");
}

/** Customers whose ids appear in the given set (a technician's own customers on their jobs). */
export function filterCustomersByIds(items: Customer[], ids: Set<string>): Customer[] {
  return items.filter((customer) => customer.itemId && ids.has(customer.itemId));
}

export function matchesSearch(customer: Customer, term: string): boolean {
  const q = term.trim().toLowerCase();
  if (!q) return true;
  return [customer.name, customer.contactName, customer.phone, customer.email]
    .some((field) => typeof field === "string" && field.toLowerCase().includes(q));
}

export function isValidEmail(email: string): boolean {
  return email.includes("@");
}
