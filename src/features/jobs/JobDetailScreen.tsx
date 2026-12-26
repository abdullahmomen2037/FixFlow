import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useCurrentUser, userDisplayName } from "../profile/useCurrentUser";
import { appRolesFromUser } from "../../lib/roles";
import { getJob, formatDate, setJobStatus } from "./jobsApi";
import type { JobStatus } from "./jobsApi";
import { listTimeline, writeTimeline, isMoveAllowed, refusalMessage, movedMessage, moveTimelineText } from "./timelineApi";
import { JobForm } from "./JobForm";
import { ChangeStatusMenu } from "./ChangeStatusMenu";
import { JobTimeline } from "./JobTimeline";
import { invoicesForJob } from "../invoices/invoicesApi";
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
  const myId = String(me.data?.data?.itemId ?? "");
  const roles = appRolesFromUser(me.data?.data);
  const isStaff = roles.includes("dispatcher") || roles.includes("manager");
  const actorName = userDisplayName(me.data?.data) || "";

  const [formOpen, setFormOpen] = useState(false);
  const [banner, setBanner] = useState<string | undefined>();

  const jobQuery = useQuery({ queryFn: () => getJob(jobId), queryKey: ["jobs", jobId] });
  const timelineQuery = useQuery({ queryFn: () => listTimeline(jobId), queryKey: ["timeline", jobId] });
  const invoiceQuery = useQuery({ queryFn: () => invoicesForJob(jobId), queryKey: ["invoices", "for-job", jobId] });
  const invoice = invoiceQuery.data?.[0];
  const job = jobQuery.data;
  const isAssignedTechnician = Boolean(job?.technicianId) && job?.technicianId === myId;

  async function move(to: JobStatus) {
    if (!job) return;
    if (!isMoveAllowed(job.status, to, isStaff, isAssignedTechnician)) {
      setBanner(refusalMessage(job.status ?? "", to));
      return;
    }
    try {
      await setJobStatus(jobId, to);
      await writeTimeline({ jobId, kind: "status", text: moveTimelineText(to), actorName });
      setBanner(movedMessage(to));
      void queryClient.invalidateQueries({ queryKey: ["jobs", jobId] });
      void queryClient.invalidateQueries({ queryKey: ["timeline", jobId] });
      void queryClient.invalidateQueries({ queryKey: ["jobs"] });
    } catch (caught) {
      setBanner((caught as Error).message || t("common.error"));
    }
  }

  function saved(_id: string, message: string) {
    setFormOpen(false);
    setBanner(message);
    void queryClient.invalidateQueries({ queryKey: ["jobs"] });
    void queryClient.invalidateQueries({ queryKey: ["jobs", jobId] });
    void queryClient.invalidateQueries({ queryKey: ["timeline", jobId] });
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
            <div className="page-actions">
              {(isStaff || isAssignedTechnician) ? (
                <ChangeStatusMenu job={job} isStaff={isStaff} isAssignedTechnician={isAssignedTechnician} onMove={move} busy={false} />
              ) : (
                <span className={`pill pill-${statusTone(job.status)}`}>{job.status || "-"}</span>
              )}
              {isStaff ? (
                <button className="ds-btn ds-btn-secondary ds-btn-sm" type="button" onClick={() => setFormOpen(true)}>{t("job.edit")}</button>
              ) : null}
              {isStaff && job.status === "Done" && !invoice ? (
                <button className="ds-btn ds-btn-sm" type="button" onClick={() => onNavigate(`/jobs/${jobId}/invoice`)}>{t("invoice.create")}</button>
              ) : null}
              {isStaff && invoice?.itemId ? (
                <button className="ds-btn ds-btn-secondary ds-btn-sm" type="button" onClick={() => onNavigate(`/invoices/${invoice.itemId}`)}>{invoice.number || t("invoice.view")}</button>
              ) : null}
            </div>
          </div>

          {isStaff && job.status !== "Done" && job.status !== "Invoiced" ? (
            <p className="muted ff-invoice-hint">{t("invoice.notDone")}</p>
          ) : null}

          <div className="table-shell">
            <table>
              <tbody>
                <tr><th>{t("job.fieldPriority")}</th><td>{job.priority || "-"}</td></tr>
                <tr><th>{t("job.colDue")}</th><td className="ff-num">{formatDate(job.dueDate)}</td></tr>
                <tr><th>{t("job.fieldStart")}</th><td className="ff-num">{formatDate(job.scheduledStart)}</td></tr>
                <tr><th>{t("job.fieldDuration")}</th><td className="ff-num">{job.durationMinutes ?? 60} min</td></tr>
                <tr><th>{t("job.fieldEquipment")}</th><td>{job.equipmentName || "-"}</td></tr>
                <tr><th>{t("job.colTechnician")}</th><td>{job.technicianName || t("job.unassigned")}</td></tr>
              </tbody>
            </table>
          </div>

          <section className="ff-detail-section">
            <h2>{t("timeline.heading")}</h2>
            {timelineQuery.isLoading ? (
              <p className="muted">{t("common.loading")}</p>
            ) : timelineQuery.isError ? (
              <p className="muted">{t("timeline.loadError")}</p>
            ) : (
              <JobTimeline entries={timelineQuery.data ?? []} />
            )}
          </section>
        </>
      )}

      {formOpen && job ? <JobForm job={job} onClose={() => setFormOpen(false)} onSaved={saved} /> : null}
    </div>
  );
}
