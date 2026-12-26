import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useCurrentUser } from "../profile/useCurrentUser";
import { appRolesFromUser } from "../../lib/roles";
import { usePeople } from "../profile/usePeople";
import { listJobs, JOB_STATUSES, formatDate } from "./jobsApi";
import type { Job } from "./jobsApi";
import { JobForm } from "./JobForm";
import { Alert } from "../../shared/ui/Alert";

type Props = { onNavigate: (path: string) => void };

export function statusTone(status: string | undefined): "good" | "warn" | "neutral" {
  if (status === "Done" || status === "Invoiced") return "good";
  if (status === "Waiting for parts" || status === "Urgent") return "warn";
  return "neutral";
}

export function JobsScreen({ onNavigate }: Props) {
  const { t } = useT();
  const queryClient = useQueryClient();
  const me = useCurrentUser();
  const roles = appRolesFromUser(me.data?.data);
  const canManage = roles.includes("dispatcher") || roles.includes("manager");
  const people = usePeople(canManage);

  const [statusFilter, setStatusFilter] = useState("");
  const [techFilter, setTechFilter] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [banner, setBanner] = useState<string | undefined>();

  const jobsQuery = useQuery({ queryFn: listJobs, queryKey: ["jobs"] });

  const rows = useMemo(() => {
    let items = jobsQuery.data ?? [];
    if (statusFilter) items = items.filter((job) => job.status === statusFilter);
    if (techFilter) items = items.filter((job) => job.technicianId === techFilter);
    return items;
  }, [jobsQuery.data, statusFilter, techFilter]);

  function saved(jobId: string, message: string) {
    setFormOpen(false);
    setBanner(message);
    void queryClient.invalidateQueries({ queryKey: ["jobs"] });
    if (jobId) onNavigate(`/jobs/${jobId}`);
  }

  return (
    <div className="ds-page">
      <div className="page-header">
        <div>
          <h1>{t("jobs.title")}</h1>
          <p>{t("jobs.subtitle")}</p>
        </div>
        {canManage ? (
          <div className="page-actions">
            <button className="ds-btn ds-btn-sm" type="button" onClick={() => setFormOpen(true)}>
              <Plus size={16} /> {t("job.add")}
            </button>
          </div>
        ) : null}
      </div>

      {banner ? <Alert tone="info">{banner}</Alert> : null}

      <div className="toolbar">
        <label className="ds-field ff-filter">
          <span className="ds-label">{t("jobs.filterStatus")}</span>
          <select className="ds-select ds-input-sm" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="">{t("jobs.allStatuses")}</option>
            {JOB_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </label>
        <label className="ds-field ff-filter">
          <span className="ds-label">{t("jobs.filterTechnician")}</span>
          <select className="ds-select ds-input-sm" value={techFilter} onChange={(event) => setTechFilter(event.target.value)}>
            <option value="">{t("jobs.allTechnicians")}</option>
            {(people.data ?? []).map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
          </select>
        </label>
      </div>

      {jobsQuery.isError ? (
        <div className="error-state">
          <span>{t("jobs.loadError")}</span>
          <button className="link-button" type="button" onClick={() => void jobsQuery.refetch()}>{t("common.retry")}</button>
        </div>
      ) : null}

      {jobsQuery.isLoading ? (
        <p className="muted">{t("common.loading")}</p>
      ) : rows.length === 0 ? (
        <div className="empty-state">
          <h3>{t("jobs.emptyTitle")}</h3>
          <p>{jobsQuery.data?.length ? t("jobs.noFilterResults") : t("jobs.empty")}</p>
          {canManage && !jobsQuery.data?.length ? (
            <button className="ds-btn ds-btn-sm" type="button" onClick={() => setFormOpen(true)}>{t("job.add")}</button>
          ) : null}
        </div>
      ) : (
        <div className="table-shell">
          <table>
            <thead>
              <tr>
                <th>{t("job.colTitle")}</th>
                <th>{t("job.fieldCustomer")}</th>
                <th>{t("job.fieldPriority")}</th>
                <th>{t("job.colDue")}</th>
                <th>{t("job.colTechnician")}</th>
                <th>{t("job.colStatus")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((job: Job) => (
                <tr key={job.itemId} className="is-link" onClick={() => job.itemId && onNavigate(`/jobs/${job.itemId}`)}>
                  <td>{job.title}</td>
                  <td className="muted">{job.customerName || "-"}</td>
                  <td>{job.priority === "Urgent" ? <span className="pill pill-warn">{job.priority}</span> : <span className="muted">{job.priority || "-"}</span>}</td>
                  <td className="ff-num">{formatDate(job.dueDate)}</td>
                  <td className="muted">{job.technicianName || t("job.unassigned")}</td>
                  <td><span className={`pill pill-${statusTone(job.status)}`}>{job.status || "-"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formOpen ? <JobForm onClose={() => setFormOpen(false)} onSaved={saved} /> : null}
    </div>
  );
}
