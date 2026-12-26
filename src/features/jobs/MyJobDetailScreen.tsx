import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useCurrentUser, userDisplayName } from "../profile/useCurrentUser";
import { appRolesFromUser } from "../../lib/roles";
import { getJob, formatDate } from "./jobsApi";
import type { JobStatus } from "./jobsApi";
import { moveJob } from "./moveJob";
import { allowedMoves } from "./timelineApi";
import { ChecklistPanel, useChecklistComplete } from "./ChecklistPanel";
import { HoursPanel } from "./HoursPanel";
import { PartsUsedPanel } from "./PartsUsedPanel";
import { NotesPanel } from "./NotesPanel";
import { Alert } from "../../shared/ui/Alert";

type Props = { jobId: string; onNavigate: (path: string) => void };

export function MyJobDetailScreen({ jobId, onNavigate }: Props) {
  const { t } = useT();
  const queryClient = useQueryClient();
  const me = useCurrentUser();
  const myId = String(me.data?.data?.itemId ?? "");
  const roles = appRolesFromUser(me.data?.data);
  const isStaff = roles.includes("dispatcher") || roles.includes("manager");
  const actorName = userDisplayName(me.data?.data) || "";

  const [banner, setBanner] = useState<string | undefined>();
  const jobQuery = useQuery({ queryFn: () => getJob(jobId), queryKey: ["jobs", jobId] });
  const job = jobQuery.data;
  const isMine = Boolean(job?.technicianId) && job?.technicianId === myId;
  const canWork = isMine || isStaff;
  const checklist = useChecklistComplete(jobId);

  async function move(to: JobStatus) {
    if (!job) return;
    if (to === "Done" && !checklist.allTicked) {
      setBanner(t("myJobs.checklistIncomplete"));
      return;
    }
    try {
      const message = await moveJob({ job, to, isStaff, isAssignedTechnician: isMine, actorName });
      setBanner(message);
      void queryClient.invalidateQueries({ queryKey: ["jobs", jobId] });
      void queryClient.invalidateQueries({ queryKey: ["jobs"] });
      void queryClient.invalidateQueries({ queryKey: ["timeline", jobId] });
    } catch (caught) {
      setBanner((caught as Error).message || t("common.error"));
    }
  }

  const moves = job ? allowedMoves({ from: job.status, isStaff, isAssignedTechnician: isMine }) : [];

  return (
    <div className="ds-page ff-phone">
      <button className="link-button" type="button" onClick={() => onNavigate("/my-jobs")}>&larr; {t("myJobs.title")}</button>
      {banner ? <Alert tone="info">{banner}</Alert> : null}

      {jobQuery.isLoading ? (
        <p className="muted">{t("common.loading")}</p>
      ) : !job ? (
        <div className="empty-state"><h3>{t("job.notFound")}</h3></div>
      ) : (
        <>
          <div className="page-header">
            <div>
              <h1>{job.title}</h1>
              <p>{job.customerName}</p>
            </div>
            <span className="pill pill-neutral">{job.status}</span>
          </div>

          <div className="ff-job-facts">
            <span>{t("job.fieldEquipment")}: {job.equipmentName || "-"}</span>
            <span>{t("job.fieldPriority")}: {job.priority || "-"}</span>
            <span>{t("job.colDue")}: <span className="ff-num">{formatDate(job.dueDate)}</span></span>
          </div>

          <div className="ff-phone-actions">
            {canWork && moves.includes("In progress") && job.status === "Assigned" ? (
              <button className="ds-btn ds-btn-lg" type="button" onClick={() => void move("In progress")}>{t("myJobs.start")}</button>
            ) : null}
            {canWork && moves.includes("Waiting for parts") ? (
              <button className="ds-btn ds-btn-secondary" type="button" onClick={() => void move("Waiting for parts")}>{t("myJobs.waiting")}</button>
            ) : null}
            {canWork && job.status === "In progress" ? (
              <button className="ds-btn ds-btn-lg" type="button" onClick={() => void move("Done")}>{t("myJobs.done")}</button>
            ) : null}
          </div>

          {job.status === "In progress" || job.status === "Waiting for parts" || job.status === "Assigned" ? (
            <ChecklistPanel jobId={jobId} who={actorName} canTick={canWork && job.status === "In progress"} />
          ) : null}

          <section className="ff-work">
            <h2>{t("myJobs.workDone")}</h2>
            <HoursPanel jobId={jobId} who={actorName} canEdit={canWork} />
            <PartsUsedPanel jobId={jobId} who={actorName} canEdit={canWork} />
            <NotesPanel jobId={jobId} who={actorName} canEdit={canWork} />
          </section>
        </>
      )}
    </div>
  );
}
