import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useCurrentUser } from "../profile/useCurrentUser";
import { appRolesFromUser } from "../../lib/roles";
import { getJob, formatDate } from "./jobsApi";
import { JobForm } from "./JobForm";
import { Alert } from "../../shared/ui/Alert";

type Props = { jobId: string; onNavigate: (path: string) => void };

function statusTone(status: string | undefined): "good" | "warn" | "neutral" {
  if (status === "Done" || status === "Invoiced") return "good";
  if (status === "Waiting for parts") return "warn";
  return "neutral";
}

export function JobDetailScreen({ jobId, onNavigate }: Props) {
  const { t } = useT();
  const queryClient = useQueryClient();
  const me = useCurrentUser();
  const roles = appRolesFromUser(me.data?.data);
  const canManage = roles.includes("dispatcher") || roles.includes("manager");

  const [formOpen, setFormOpen] = useState(false);
  const [banner, setBanner] = useState<string | undefined>();

  const jobQuery = useQuery({ queryFn: () => getJob(jobId), queryKey: ["jobs", jobId] });
  const job = jobQuery.data;

  function saved(_id: string, message: string) {
    setFormOpen(false);
    setBanner(message);
    void queryClient.invalidateQueries({ queryKey: ["jobs"] });
    void queryClient.invalidateQueries({ queryKey: ["jobs", jobId] });
  }

  return (
    <div className="ds-page">
      <button className="link-button" type="button" onClick={() => onNavigate("/jobs")}>
        &larr; {t("jobs.title")}
      </button>

      {banner ? <Alert tone="info">{banner}</Alert> : null}

      {jobQuery.isLoading ? (
        <p className="muted">{t("common.loading")}</p>
      ) : jobQuery.isError ? (
        <div className="error-state">
          <span>{t("jobs.loadError")}</span>
          <button className="link-button" type="button" onClick={() => void jobQuery.refetch()}>{t("common.retry")}</button>
        </div>
      ) : !job ? (
        <div className="empty-state">
          <h3>{t("job.notFound")}</h3>
          <button className="ds-btn ds-btn-sm" type="button" onClick={() => onNavigate("/jobs")}>{t("jobs.title")}</button>
        </div>
      ) : (
        <>
          <div className="page-header">
            <div>
              <h1>{job.title}</h1>
              <p>{job.customerName}</p>
            </div>
            {canManage ? (
              <div className="page-actions">
                <button className="ds-btn ds-btn-secondary ds-btn-sm" type="button" onClick={() => setFormOpen(true)}>{t("job.edit")}</button>
              </div>
            ) : null}
          </div>

          <div className="table-shell">
            <table>
              <tbody>
                <tr><th>{t("job.colStatus")}</th><td><span className={`pill pill-${statusTone(job.status)}`}>{job.status || "-"}</span></td></tr>
                <tr><th>{t("job.fieldPriority")}</th><td>{job.priority || "-"}</td></tr>
                <tr><th>{t("job.colDue")}</th><td className="ff-num">{formatDate(job.dueDate)}</td></tr>
                <tr><th>{t("job.fieldStart")}</th><td className="ff-num">{formatDate(job.scheduledStart)}</td></tr>
                <tr><th>{t("job.fieldDuration")}</th><td className="ff-num">{job.durationMinutes ?? 60} min</td></tr>
                <tr><th>{t("job.fieldEquipment")}</th><td>{job.equipmentName || "-"}</td></tr>
                <tr><th>{t("job.colTechnician")}</th><td>{job.technicianName || t("job.unassigned")}</td></tr>
              </tbody>
            </table>
          </div>
        </>
      )}

      {formOpen && job ? <JobForm job={job} onClose={() => setFormOpen(false)} onSaved={saved} /> : null}
    </div>
  );
}
