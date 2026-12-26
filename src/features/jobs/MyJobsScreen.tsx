import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useCurrentUser } from "../profile/useCurrentUser";
import { listJobs, formatDate } from "./jobsApi";
import type { Job } from "./jobsApi";
import { statusTone } from "./JobsScreen";

type Props = { onNavigate: (path: string) => void };

function sameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function MyJobsScreen({ onNavigate }: Props) {
  const { t } = useT();
  const me = useCurrentUser();
  const myId = String(me.data?.data?.itemId ?? "");
  const [tab, setTab] = useState<"today" | "all">("today");

  const jobsQuery = useQuery({ queryFn: listJobs, queryKey: ["jobs"] });

  const mine = useMemo(
    () => (jobsQuery.data ?? []).filter((job) => job.technicianId === myId),
    [jobsQuery.data, myId]
  );

  const today = useMemo(() => {
    const now = new Date();
    return mine
      .filter((job) => job.dueDate && sameDay(new Date(job.dueDate), now))
      .sort((a, b) => new Date(a.scheduledStart ?? 0).getTime() - new Date(b.scheduledStart ?? 0).getTime());
  }, [mine]);

  const all = useMemo(
    () => [...mine].sort((a, b) => new Date(a.dueDate ?? 0).getTime() - new Date(b.dueDate ?? 0).getTime()),
    [mine]
  );

  const shown: Job[] = tab === "today" ? today : all;

  return (
    <div className="ds-page ff-phone">
      <div className="page-header">
        <div>
          <h1>{t("myJobs.title")}</h1>
        </div>
      </div>

      <div className="ds-tabs" role="tablist">
        <button type="button" role="tab" className={`ds-tab ${tab === "today" ? "ds-active" : ""}`} onClick={() => setTab("today")}>{t("myJobs.today")} ({today.length})</button>
        <button type="button" role="tab" className={`ds-tab ${tab === "all" ? "ds-active" : ""}`} onClick={() => setTab("all")}>{t("myJobs.all")} ({all.length})</button>
      </div>

      {jobsQuery.isError ? (
        <div className="error-state">
          <span>{t("jobs.loadError")}</span>
          <button className="link-button" type="button" onClick={() => void jobsQuery.refetch()}>{t("common.retry")}</button>
        </div>
      ) : jobsQuery.isLoading ? (
        <p className="muted">{t("common.loading")}</p>
      ) : shown.length === 0 ? (
        <div className="empty-state">
          <h3>{t("myJobs.emptyTitle")}</h3>
          <p>{t("myJobs.empty")}</p>
        </div>
      ) : (
        <div className="ff-job-cards">
          {shown.map((job) => (
            <button key={job.itemId} type="button" className="ff-job-card" onClick={() => job.itemId && onNavigate(`/my-jobs/${job.itemId}`)}>
              <div className="ff-job-card-top">
                <span className="ff-job-card-title">{job.title}</span>
                <span className={`pill pill-${statusTone(job.status)}`}>{job.status || "-"}</span>
              </div>
              <p className="muted ff-job-card-customer">{job.customerName || "-"}</p>
              <div className="ff-job-card-foot">
                <span className="ff-num">{formatDate(job.dueDate)}</span>
                {job.priority === "Urgent" ? <span className="pill pill-warn">Urgent</span> : null}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
