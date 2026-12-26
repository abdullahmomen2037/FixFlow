import { collection, assertAcknowledged, readList, readOne } from "../../lib/blocks/data";
import { listEquipment } from "../customers/sitesApi";
import type { Equipment } from "../customers/sitesApi";

export type JobStatus = "New" | "Assigned" | "In progress" | "Waiting for parts" | "Done" | "Invoiced";
export type JobPriority = "Low" | "Normal" | "Urgent";

export const JOB_STATUSES: JobStatus[] = ["New", "Assigned", "In progress", "Waiting for parts", "Done", "Invoiced"];
export const JOB_PRIORITIES: JobPriority[] = ["Low", "Normal", "Urgent"];
export const DEFAULT_DURATION = 60;
export const DEFAULT_CHECKLIST = ["Isolate power", "Inspect and test", "Replace parts", "Test and clean up"];

export type Job = {
  itemId?: string;
  title?: string;
  customerId?: string;
  customerName?: string;
  equipmentId?: string;
  equipmentName?: string;
  priority?: JobPriority | string;
  dueDate?: string;
  scheduledStart?: string;
  durationMinutes?: number;
  technicianId?: string;
  technicianName?: string;
  status?: JobStatus | string;
  doneDate?: string;
  createdAt?: string;
};

export type JobInput = {
  title: string;
  customerId: string;
  customerName: string;
  equipmentId: string;
  equipmentName: string;
  priority: JobPriority;
  dueDate: string;
  scheduledStart: string;
  durationMinutes: number;
  technicianId: string;
  technicianName: string;
  status: JobStatus;
};

const jobs = collection("Job", [
  "title", "customerId", "customerName", "equipmentId", "equipmentName", "priority",
  "dueDate", "scheduledStart", "durationMinutes", "technicianId", "technicianName", "status", "doneDate", "createdAt"
]);
const checklist = collection("ChecklistItem", ["jobId", "label", "ticked", "position", "tickedByName"]);

export async function listJobs(): Promise<Job[]> {
  const result = readList<Job>(await jobs.list({ pageNo: 1, pageSize: 1000 }), "getJobs");
  return [...result.items].sort((a, b) => new Date(a.dueDate ?? 0).getTime() - new Date(b.dueDate ?? 0).getTime());
}

export async function getJob(itemId: string): Promise<Job | undefined> {
  return readOne<Job>(await jobs.get(itemId), "getJobs");
}

export async function setJobStatus(itemId: string, status: JobStatus): Promise<void> {
  const payload: Record<string, unknown> = { status };
  if (status === "Done") payload.doneDate = new Date().toISOString();
  assertAcknowledged(await jobs.update(itemId, payload), "Saving the job");
}

export async function setJobTechnician(itemId: string, technicianId: string, technicianName: string, status: JobStatus): Promise<void> {
  assertAcknowledged(await jobs.update(itemId, { technicianId, technicianName, status }), "Saving the job");
}export async function listEquipmentForCustomer(customerId: string): Promise<Equipment[]> {
  return listEquipment(customerId);
}

export async function createJob(input: JobInput): Promise<string> {
  const response = await jobs.create({
    ...input,
    dueDate: toFullDateTime(input.dueDate, "00:00"),
    scheduledStart: toFullDateTime(input.scheduledStart, undefined)
  });
  assertAcknowledged(response, "Saving the job");
  const created = readOne<Job>(response, "createJob") ?? readOne<Job>(response, "getJobs");
  const jobId = created?.itemId;
  if (jobId) await seedChecklist(jobId);
  return jobId ?? "";
}

export async function updateJob(itemId: string, input: Partial<JobInput>): Promise<void> {
  const payload: Record<string, unknown> = { ...input };
  if (input.dueDate) payload.dueDate = toFullDateTime(input.dueDate, "00:00");
  if (input.scheduledStart) payload.scheduledStart = toFullDateTime(input.scheduledStart, undefined);
  assertAcknowledged(await jobs.update(itemId, payload), "Saving the job");
}

async function seedChecklist(jobId: string): Promise<void> {
  await Promise.all(
    DEFAULT_CHECKLIST.map((label, position) =>
      checklist.create({ jobId, label, ticked: false, position })
    )
  );
}

/** A date-picker value ("2026-12-31") becomes a full timestamp the gateway accepts; a bare date is refused. */
export function toFullDateTime(value: string, timeFallback: string | undefined): string {
  if (!value) return "";
  if (value.includes("T")) {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : parsed.toISOString();
  }
  const time = timeFallback ?? "00:00";
  const parsed = new Date(`${value}T${time}:00`);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toISOString();
}

/** The value a date input wants from a stored timestamp. */
export function dateInputValue(value: string | undefined): string {
  if (!value) return "";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString().slice(0, 10);
}

export function timeInputValue(value: string | undefined): string {
  if (!value) return "";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString().slice(11, 16);
}

export function formatDate(value: string | undefined): string {
  if (!value) return "-";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}
