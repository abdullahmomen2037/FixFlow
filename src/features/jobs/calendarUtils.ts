import type { Job } from "./jobsApi";

export type WeekDay = { date: Date; label: string; iso: string };

export function startOfWeek(base: Date): Date {
  const date = new Date(base);
  date.setHours(0, 0, 0, 0);
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diff);
  return date;
}

export function addDays(base: Date, days: number): Date {
  const date = new Date(base);
  date.setDate(date.getDate() + days);
  return date;
}

export function weekDays(monday: Date): WeekDay[] {
  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(monday, index);
    return {
      date,
      iso: date.toISOString().slice(0, 10),
      label: date.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short" })
    };
  });
}

export function sameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export type Overlap = { technicianName: string; dayLabel: string; time: string; count: number };

/** Two jobs overlap when their [start, start + duration) windows share at least one minute. */
function overlaps(a: { start: number; end: number }, b: { start: number; end: number }): boolean {
  return a.start < b.end && b.start < a.end;
}

type Window = { start: number; end: number };

/** Find overlapping pairs of the same technician and return one summary per conflict, naming the technician,
 *  the day and the earliest shared start time. */
export function findOverlaps(jobs: Job[]): Overlap[] {
  const byTechDay = new Map<string, Job[]>();
  for (const job of jobs) {
    if (!job.technicianId || !job.scheduledStart) continue;
    const start = new Date(job.scheduledStart);
    if (Number.isNaN(start.getTime())) continue;
    const key = `${job.technicianId}|${start.toISOString().slice(0, 10)}`;
    const list = byTechDay.get(key) ?? [];
    list.push(job);
    byTechDay.set(key, list);
  }

  const result: Overlap[] = [];
  for (const list of byTechDay.values()) {
    if (list.length < 2) continue;
    const windows: Window[] = list.map((job) => {
      const start = new Date(job.scheduledStart!).getTime();
      return { start, end: start + durationMs(job) };
    });
    const conflicting = new Set<number>();
    for (let i = 0; i < windows.length; i += 1) {
      const a = windows[i]!;
      for (let j = i + 1; j < windows.length; j += 1) {
        const b = windows[j]!;
        if (overlaps(a, b)) {
          conflicting.add(i);
          conflicting.add(j);
        }
      }
    }
    if (conflicting.size === 0) continue;
    const earliestEnd = [...conflicting].map((index) => windows[index]!.end).sort((a, b) => a - b)[0]!;
    const sample = new Date(earliestEnd);
    result.push({
      technicianName: list[0]!.technicianName || "Technician",
      dayLabel: sample.toLocaleDateString("en-GB", { weekday: "long" }),
      time: sample.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
      count: conflicting.size
    });
  }
  return result;
}

export function durationMs(job: Job): number {
  return Math.max(1, Number(job.durationMinutes ?? 60)) * 60_000;
}

/** Ids of jobs that share time with another job of the same technician on the same day. */
export function conflictingJobIds(jobs: Job[]): Set<string> {
  const flagged = new Set<string>();
  const byTechDay = new Map<string, Job[]>();
  for (const job of jobs) {
    if (!job.technicianId || !job.scheduledStart || !job.itemId) continue;
    const start = new Date(job.scheduledStart);
    if (Number.isNaN(start.getTime())) continue;
    const key = `${job.technicianId}|${start.toISOString().slice(0, 10)}`;
    const list = byTechDay.get(key) ?? [];
    list.push(job);
    byTechDay.set(key, list);
  }
  for (const list of byTechDay.values()) {
    for (let i = 0; i < list.length; i += 1) {
      const ai = list[i]!;
      const a = { start: new Date(ai.scheduledStart!).getTime(), end: 0 };
      a.end = a.start + durationMs(ai);
      for (let j = i + 1; j < list.length; j += 1) {
        const bj = list[j]!;
        const b = { start: new Date(bj.scheduledStart!).getTime(), end: 0 };
        b.end = b.start + durationMs(bj);
        if (overlaps(a, b)) {
          if (ai.itemId) flagged.add(ai.itemId);
          if (bj.itemId) flagged.add(bj.itemId);
        }
      }
    }
  }
  return flagged;
}

export function overlapMessage(overlap: Overlap): string {
  return `${overlap.count} jobs overlap for ${overlap.technicianName}, ${overlap.dayLabel} ${overlap.time}.`;
}
