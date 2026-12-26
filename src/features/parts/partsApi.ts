import { collection, assertAcknowledged, readList } from "../../lib/blocks/data";

export type Part = {
  itemId?: string;
  name?: string;
  stockCount?: number;
  reorderLevel?: number;
  price?: number;
};

const parts = collection("Part", ["name", "stockCount", "reorderLevel", "price"]);

export async function listParts(): Promise<Part[]> {
  const result = readList<Part>(await parts.list({ pageNo: 1, pageSize: 1000, sort: { name: 1 } }), "getParts");
  return result.items;
}

export async function createPart(input: Part): Promise<void> {
  assertAcknowledged(await parts.create(input), "Saving the part");
}

export async function updatePart(itemId: string, input: Partial<Part>): Promise<void> {
  assertAcknowledged(await parts.update(itemId, input), "Saving the part");
}

export function isLowStock(part: Part): boolean {
  const stock = Number(part.stockCount ?? 0);
  const reorder = Number(part.reorderLevel ?? 0);
  return stock <= reorder;
}

export function countLowStock(items: Part[]): number {
  return items.filter(isLowStock).length;
}

export function lowStockSentence(count: number): string {
  if (count === 1) return "1 part at or below its reorder level.";
  return `${count} parts are at or below their reorder level.`;
}

export function matchesPart(part: Part, term: string): boolean {
  const q = term.trim().toLowerCase();
  if (!q) return true;
  return typeof part.name === "string" && part.name.toLowerCase().includes(q);
}

export function money(value: number | undefined): string {
  return `\u20ac${Number(value ?? 0).toFixed(2)}`;
}
