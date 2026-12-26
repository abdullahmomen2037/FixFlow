import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useCurrentUser } from "../profile/useCurrentUser";
import { appRolesFromUser } from "../../lib/roles";
import { usePeople } from "../profile/usePeople";
import { listJobs } from "./jobsApi";
import type { Job } from "./jobsApi";
import {
  startOfWeek, addDays, weekDays, findOverlaps, conflictingJobIds, overlapMessage, sameDay, durationMs
} from "./calendarUtils";
import { Alert } from "../../shared/ui/Alert";

type Props = { onNavigate: (path: string) => void };

function timeOf(value: string | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

export function CalendarScreen({ onNavigate }: Props) {
  const { t } = useT();
  const me = useCurrentUser();
  const myId = String(me.data?.data?.itemId ?? "");
  const roles = appRolesFromUser(me.data?.data);
  const isStaff = roles.includes("dispatcher") || roles.includes("manager");
  const isTechOnly = roles.includes("technician") && !isStaff;
  const people = usePeople(isStaff);

  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [techFilter, setTechFilter] = useState("");

  const jobsQuery = useQuery({ queryFn: listJobs, queryKey: ["jobs"] });
  const days = weekDays(weekStart);

  const weekJobs = useMemo(() => {
    const all = jobsQuery.data ?? [];
    return all.filter((job) => {
      if (!job.scheduledStart) return false;
      const start = new Date(job.scheduledStart);
      return start >= weekStart && start < addDays(weekStart, 7);
    });
  }, [jobsQuery.data, weekStart]);

  const technicians = useMemo(() => {
    const named = new Map<string, string>();
    for (const job of jobsQuery.data ?? []) {
      if (job.technicianId && job.technicianId !== "undefined") named.set(job.technicianId, job.technicianName || "Technician");
    }
    let list = [...named.entries()].map(([id, name]) => ({ id, name }));
    if (isTechOnly) list = list.filter((entry) => entry.id === myId);
    if (techFilter) list = list.filter((entry) => entry.id === techFilter);
    return list.sort((a, b) => a.name.localeCompare(b.name));
  }, [jobsQuery.data, isTechOnly, myId, techFilter]);

  const overlaps = findOverlaps(weekJobs);
  const flagged = conflictingJobIds(weekJobs);
  const unassigned = weekJobs.filter((job) => !job.technicianId);

  function jobsFor(techId: string, day: Date): Job[] {
    return weekJobs
      .filter((job) => job.technicianId === techId && job.scheduledStart && sameDay(new Date(job.scheduledStart), day))
      .sort((a, b) => new Date(a.scheduledStart ?? 0).getTime() - new Date(b.scheduledStart ?? 0).getTime());
  }

  const weekLabel = `${weekStart.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })} – ${addDays(weekStart, 6).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}`;

  return (
    <div className="ds-page">
      <div className="page-header">
        <div>
          <h1>{t("calendar.title")}</h1>
          <p>{weekLabel}</p>
        </div>
        <div className="page-actions">
          <button className="ds-btn ds-btn-secondary ds-btn-sm" type="button" onClick={() => setWeekStart(addDays(weekStart, -7))}><ChevronLeft size={16} />{t("common.prev")}</button>
          <button className="ds-btn ds-btn-secondary ds-btn-sm" type="button" onClick={() => setWeekStart(startOfWeek(new Date()))}>{t("calendar.thisWeek")}</button>
          <button className="ds-btn ds-btn-secondary ds-btn-sm" type="button" onClick={() => setWeekStart(addDays(weekStart, 7))}>{t("common.next")}<ChevronRight size={16} /></button>
        </div>
      </div>

      <div className="toolbar">
        <label className="ds-field ff-filter">
          <span className="ds-label">{t("jobs.filterTechnician")}</span>
          <select className="ds-select ds-input-sm" value={techFilter} onChange={(event) => setTechFilter(event.target.value)}>
            <option value="">{t("calendar.allTechnicians")}</option>
            {(people.data ?? []).map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
          </select>
        </label>
      </div>

      {overlaps.length > 0 ? (
        <div className="ff-calendar-warnings">
          {overlaps.map((overlap, index) => (
            <Alert key={index} tone="warn">{overlapMessage(overlap)}</Alert>
          ))}
        </div>
      ) : null}

      {jobsQuery.isError ? (
        <div className="error-state">
          <span>{t("jobs.loadError")}</span>
          <button className="link-button" type="button" onClick={() => void jobsQuery.refetch()}>{t("common.retry")}</button>
        </div>
      ) : jobsQuery.isLoading ? (
        <p className="muted">{t("common.loading")}</p>
      ) : technicians.length === 0 && unassigned.length === 0 ? (
        <div className="empty-state"><h3>{t("calendar.emptyTitle")}</h3><p>{t("calendar.empty")}</p></div>
      ) : (
        <div className="ff-calendar-wrap">
          <div className="ff-calendar" style={{ gridTemplateColumns: `120px repeat(${technicians.length}, minmax(140px, 1fr))` }}>
            <div className="ff-cal-head">{t("calendar.technician")}</div>
            {technicians.map((tech) => <div key={tech.id} className="ff-cal-head">{tech.name}</div>)}

            {days.map((day) => (
              <CalendarRow
                key={day.iso}
                dayLabel={day.label}
                cells={technicians.map((tech) => (
                  <div key={tech.id} className="ff-cal-cell">
                    {jobsFor(tech.id, day.date).map((job) => (
                      <JobBlock key={job.itemId} job={job} flagged={job.itemId ? flagged.has(job.itemId) : false} onOpen={onNavigate} />
                    ))}
                  </div>
                ))}
              />
            ))}
          </div>

          <div className="ff-calendar-unassigned">
            <h2>{t("calendar.unassigned")}</h2>
            {unassigned.length === 0 ? (
              <p className="muted">{t("calendar.noUnassigned")}</p>
            ) : (
              <ul className="ff-unassigned-list">
                {unassigned.map((job) => (
                  <li key={job.itemId}>
                    <button className="link-button" type="button" onClick={() => job.itemId && onNavigate(`/jobs/${job.itemId}`)}>{job.title}</button>
                    <span className="muted"> · {timeOf(job.scheduledStart)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function CalendarRow({ dayLabel, cells }: { dayLabel: string; cells: React.ReactNode[] }) {
  return (
    <>
      <div className="ff-cal-day">{dayLabel}</div>
      {cells}
    </>
  );
}

function JobBlock({ job, flagged, onOpen }: { job: Job; flagged: boolean; onOpen: (path: string) => void }) {
  const height = Math.max(28, (durationMs(job) / 60_000) * 0.9);
  return (
    <button
      type="button"
      className={`ff-cal-block ${flagged ? "is-conflict" : ""}`}
      style={{ minHeight: `${height}px` }}
      onClick={() => job.itemId && onOpen(`/jobs/${job.itemId}`)}
    >
      <span className="ff-cal-time ff-num">{timeOf(job.scheduledStart)}</span>
      <span className="ff-cal-title">{job.title}</span>
      {flagged ? <span className="ff-cal-flag" aria-hidden="true" /> : null}
    </button>
  );
}
