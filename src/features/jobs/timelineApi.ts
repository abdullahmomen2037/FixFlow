import { collection, assertAcknowledged, readList } from "../../lib/blocks/data";
import type { JobStatus } from "./jobsApi";
import { JOB_STATUSES } from "./jobsApi";

export type TimelineEntry = {
  itemId?: string;
  jobId?: string;
  kind?: string;
  text?: string;
  actorName?: string;
  createdAt?: string;
};

const timeline = collection("TimelineEntry", ["jobId", "kind", "text", "actorName", "createdAt"]);

/** The statuses each status may move to. These are the only allowed moves. */
const ALLOWED: Record<JobStatus, JobStatus[]> = {
  New: ["Assigned"],
  Assigned: ["New", "In progress"],
  "In progress": ["Waiting for parts", "Done"],
  "Waiting for parts": ["In progress"],
  Done: ["Invoiced"],
  Invoiced: []
};

/** Moves a dispatcher or manager may make, beyond what the technician may make. */
const STAFF_ONLY: JobStatus[] = ["Assigned", "New", "Invoiced"];
/** Moves only the assigned technician may make on their own jobs. */
const TECHNICIAN_MOVES: JobStatus[] = ["In progress", "Waiting for parts", "Done"];

export function isJobStatus(value: unknown): value is JobStatus {
  return typeof value === "string" && (JOB_STATUSES as string[]).includes(value);
}

/** The moves offered from a status, filtered to what this person may make. A technician only moves their
 *  own assigned jobs, and only to In progress, Waiting for parts or Done. */
export function allowedMoves(params: {
  from: JobStatus | string | undefined;
  isStaff: boolean;
  isAssignedTechnician: boolean;
}): JobStatus[] {
  if (!isJobStatus(params.from)) return [];
  const targets = ALLOWED[params.from] ?? [];
  return targets.filter((to) => {
    if (params.isStaff) return true;
    if (!params.isAssignedTechnician) return false;
    if (STAFF_ONLY.includes(to)) return false;
    return TECHNICIAN_MOVES.includes(to);
  });
}

export function isMoveAllowed(from: JobStatus | string | undefined, to: JobStatus, isStaff: boolean, isAssignedTechnician: boolean): boolean {
  return allowedMoves({ from, isStaff, isAssignedTechnician }).includes(to);
}

export function refusalMessage(from: JobStatus | string, to: JobStatus): string {
  return `You can't move this job from ${from} to ${to}.`;
}

export function movedMessage(to: JobStatus): string {
  return `Job moved to ${to}.`;
}

export async function listTimeline(jobId: string): Promise<TimelineEntry[]> {
  const result = readList<TimelineEntry>(
    await timeline.list({ pageNo: 1, pageSize: 500, filter: { jobId } }),
    "getTimelineEntrys"
  );
  return [...result.items].sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime());
}

export async function writeTimeline(input: { jobId: string; kind: string; text: string; actorName: string }): Promise<void> {
  assertAcknowledged(
    await timeline.create({ ...input, createdAt: new Date().toISOString() }),
    "Saving the timeline entry"
  );
}

export function moveTimelineText(to: JobStatus): string {
  return `Status changed to ${to}.`;
}
