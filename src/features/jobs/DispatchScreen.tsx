import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useCurrentUser, userDisplayName } from "../profile/useCurrentUser";
import { appRolesFromUser } from "../../lib/roles";
import { usePeople } from "../profile/usePeople";
import { listJobs, JOB_STATUSES, JOB_PRIORITIES } from "./jobsApi";
import type { Job, JobStatus } from "./jobsApi";
import { allowedMoves } from "./timelineApi";
import { moveJob } from "./moveJob";
import { Alert } from "../../shared/ui/Alert";

type Props = { onNavigate: (path: string) => void };

const PER_COLUMN = 100;

function isOverdue(job: Job): boolean {
  if (job.status === "Done" || job.status === "Invoiced") return false;
  if (!job.dueDate) return false;
  const due = new Date(job.dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due.getTime() < today.getTime();
}

export function DispatchScreen({ onNavigate }: Props) {
  const { t } = useT();
  const queryClient = useQueryClient();
  const me = useCurrentUser();
  const roles = appRolesFromUser(me.data?.data);
  const isStaff = roles.includes("dispatcher") || roles.includes("manager");
  const actorName = userDisplayName(me.data?.data) || "";
  const people = usePeople(isStaff);

  const [techFilter, setTechFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [pages, setPages] = useState<Record<string, number>>({});
  const [banner, setBanner] = useState<string | undefined>();
  const [dragId, setDragId] = useState<string | undefined>();
  const [hoverStatus, setHoverStatus] = useState<string | undefined>();

  const jobsQuery = useQuery({ queryFn: listJobs, queryKey: ["jobs"] });

  const jobs = useMemo(() => {
    let items = jobsQuery.data ?? [];
    if (techFilter) items = items.filter((job) => job.technicianId === techFilter);
    if (priorityFilter) items = items.filter((job) => job.priority === priorityFilter);
    return items;
  }, [jobsQuery.data, techFilter, priorityFilter]);

  const byStatus = useMemo(() => {
    const map: Record<string, Job[]> = {};
    for (const status of JOB_STATUSES) {
      map[status] = jobs
        .filter((job) => job.status === status)
        .sort((a, b) => new Date(a.dueDate ?? 0).getTime() - new Date(b.dueDate ?? 0).getTime());
    }
    return map;
  }, [jobs]);

  function canMoveTo(job: Job | undefined, status: JobStatus): boolean {
    if (!job) return false;
    const isAssigned = Boolean(job.technicianId) && job.technicianId === String(me.data?.data?.itemId ?? "");
    return allowedMoves({ from: job.status, isStaff, isAssignedTechnician: isAssigned }).includes(status);
  }

  async function handleDrop(target: JobStatus) {
    setHoverStatus(undefined);
    const job = jobs.find((item) => item.itemId === dragId);
    setDragId(undefined);
    if (!job || job.status === target) return;
    if (!isStaff) return;
    try {
      await moveJob({ job, to: target, isStaff, isAssignedTechnician: false, actorName });
      setBanner(`Job moved to ${target}.`);
      void queryClient.invalidateQueries({ queryKey: ["jobs"] });
    } catch (caught) {
      setBanner((caught as Error).message || t("common.error"));
    }
  }

  return (
    <div className="ds-page">
      <div className="page-header">
        <div>
          <h1>{t("dispatch.title")}</h1>
          <p>{isStaff ? t("dispatch.subtitle") : t("dispatch.subtitleRead")}</p>
        </div>
      </div>

      {banner ? <Alert tone="info">{banner}</Alert> : null}

      <div className="toolbar">
        <label className="ds-field ff-filter">
          <span className="ds-label">{t("jobs.filterTechnician")}</span>
          <select className="ds-select ds-input-sm" value={techFilter} onChange={(event) => setTechFilter(event.target.value)}>
            <option value="">{t("jobs.allTechnicians")}</option>
            {(people.data ?? []).map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
          </select>
        </label>
        <label className="ds-field ff-filter">
          <span className="ds-label">{t("job.fieldPriority")}</span>
          <select className="ds-select ds-input-sm" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}>
            <option value="">{t("dispatch.allPriorities")}</option>
            {JOB_PRIORITIES.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
      </div>

      {jobsQuery.isError ? (
        <div className="error-state">
          <span>{t("jobs.loadError")}</span>
          <button className="link-button" type="button" onClick={() => void jobsQuery.refetch()}>{t("common.retry")}</button>
        </div>
      ) : jobsQuery.isLoading ? (
        <p className="muted">{t("common.loading")}</p>
      ) : (
        <div className="ff-board">
          {JOB_STATUSES.map((status) => {
            const columnJobs = byStatus[status] ?? [];
            const page = pages[status] ?? 1;
            const totalPages = Math.max(1, Math.ceil(columnJobs.length / PER_COLUMN));
            const shown = columnJobs.slice((page - 1) * PER_COLUMN, page * PER_COLUMN);
            return (
              <div
                key={status}
                className={`ff-board-col ${hoverStatus === status ? "is-hover" : ""}`}
                onDragOver={(event) => { if (isStaff && canMoveTo(jobs.find((j) => j.itemId === dragId), status)) { event.preventDefault(); setHoverStatus(status); } }}
                onDragLeave={() => setHoverStatus((current) => (current === status ? undefined : current))}
                onDrop={(event) => { event.preventDefault(); void handleDrop(status); }}
              >
                <div className="ff-board-col-head">
                  <h2>{status}</h2>
                  <span className="ff-num muted">{columnJobs.length}</span>
                </div>
                <div className="ff-board-cards">
                  {shown.length === 0 ? (
                    <p className="ff-board-empty muted">{t("dispatch.emptyColumn")}</p>
                  ) : (
                    shown.map((job) => (
                      <article
                        key={job.itemId}
                        className="ff-board-card"
                        draggable={isStaff}
                        onDragStart={() => { if (isStaff) setDragId(job.itemId); }}
                        onDragEnd={() => { setDragId(undefined); setHoverStatus(undefined); }}
                        onClick={() => job.itemId && onNavigate(`/jobs/${job.itemId}`)}
                      >
                        <div className="ff-board-card-top">
                          <span className="ff-board-title">{job.title}</span>
                          {job.priority === "Urgent" ? <span className="pill pill-warn">Urgent</span> : null}
                          {isOverdue(job) ? <span className="pill pill-danger">Overdue</span> : null}
                        </div>
                        <p className="ff-board-customer muted">{job.customerName || "-"}</p>
                        <div className="ff-board-card-foot">
                          <span className={`pill pill-${job.priority === "Urgent" ? "warn" : "neutral"}`}>{job.priority || "-"}</span>
                          <span className="muted ff-board-tech">{job.technicianName || t("job.unassigned")}</span>
                        </div>
                      </article>
                    ))
                  )}
                </div>
                {totalPages > 1 ? (
                  <div className="ff-board-pager">
                    <button className="ds-btn ds-btn-ghost ds-btn-sm" type="button" disabled={page <= 1} onClick={() => setPages({ ...pages, [status]: page - 1 })}>{t("common.prev")}</button>
                    <span className="ff-num">{page}/{totalPages}</span>
                    <button className="ds-btn ds-btn-ghost ds-btn-sm" type="button" disabled={page >= totalPages} onClick={() => setPages({ ...pages, [status]: page + 1 })}>{t("common.next")}</button>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

