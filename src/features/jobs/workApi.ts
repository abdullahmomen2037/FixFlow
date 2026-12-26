import { collection, assertAcknowledged, readList } from "../../lib/blocks/data";
import type { Job } from "./jobsApi";

export type ChecklistItem = {
  itemId?: string;
  jobId?: string;
  label?: string;
  ticked?: boolean;
  position?: number;
  tickedByName?: string;
};

export type HoursEntry = {
  itemId?: string;
  jobId?: string;
  minutes?: number;
  note?: string;
  loggedByName?: string;
};

export type PartUsed = {
  itemId?: string;
  jobId?: string;
  partId?: string;
  partName?: string;
  quantity?: number;
  unitPrice?: number;
  addedByName?: string;
};

export type JobNote = {
  itemId?: string;
  jobId?: string;
  text?: string;
  authorName?: string;
};

const checklist = collection("ChecklistItem", ["jobId", "label", "ticked", "position", "tickedByName"]);
const hours = collection("HoursEntry", ["jobId", "minutes", "note", "loggedByName"]);
const partsUsed = collection("PartUsed", ["jobId", "partId", "partName", "quantity", "unitPrice", "addedByName"]);
const notes = collection("Note", ["jobId", "text", "authorName"]);

export async function listChecklist(jobId: string): Promise<ChecklistItem[]> {
  const result = readList<ChecklistItem>(await checklist.list({ pageNo: 1, pageSize: 100, filter: { jobId } }), "getChecklistItems");
  return [...result.items].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
}

export async function setChecklistTicked(item: ChecklistItem, ticked: boolean, who: string): Promise<void> {
  if (!item.itemId) throw new Error("This checklist item was not found.");
  assertAcknowledged(await checklist.update(item.itemId, { ticked, tickedByName: ticked ? who : "" }), "Saving the checklist");
}

export async function listHours(jobId: string): Promise<HoursEntry[]> {
  const result = readList<HoursEntry>(await hours.list({ pageNo: 1, pageSize: 200, filter: { jobId } }), "getHoursEntrys");
  return result.items;
}

export async function addHours(input: { jobId: string; minutes: number; note: string; loggedByName: string }): Promise<void> {
  assertAcknowledged(await hours.create(input), "Saving the hours");
}

export async function removeHours(itemId: string): Promise<void> {
  assertAcknowledged(await hours.delete(itemId), "Removing the hours");
}

export async function listPartsUsed(jobId: string): Promise<PartUsed[]> {
  const result = readList<PartUsed>(await partsUsed.list({ pageNo: 1, pageSize: 200, filter: { jobId } }), "getPartUseds");
  return result.items;
}

export async function addPartUsed(input: { jobId: string; partId: string; partName: string; quantity: number; unitPrice: number; addedByName: string }): Promise<string> {
  const response = await partsUsed.create(input);
  assertAcknowledged(response, "Saving the part");
  const created = readList<PartUsed>(response, "getPartUseds").items[0];
  return created?.itemId ?? "";
}

export async function removePartUsed(itemId: string): Promise<void> {
  assertAcknowledged(await partsUsed.delete(itemId), "Removing the part");
}

export async function listNotes(jobId: string): Promise<JobNote[]> {
  const result = readList<JobNote>(await notes.list({ pageNo: 1, pageSize: 200, filter: { jobId } }), "getNotes");
  return result.items;
}

export async function addNote(input: { jobId: string; text: string; authorName: string }): Promise<void> {
  assertAcknowledged(await notes.create(input), "Saving the note");
}

export function totalMinutes(entries: HoursEntry[]): number {
  return entries.reduce((sum, entry) => sum + Number(entry.minutes ?? 0), 0);
}

export function formatHours(minutes: number): string {
  if (minutes <= 0) return "0h";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function money(value: number | undefined): string {
  return `\u20ac${Number(value ?? 0).toFixed(2)}`;
}
