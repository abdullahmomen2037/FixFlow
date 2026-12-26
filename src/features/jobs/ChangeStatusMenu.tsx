import { useT } from "../../lib/i18n/LocalizationProvider";
import { StatusPill } from "../../shared/ui/StatusPill";
import { allowedMoves } from "./timelineApi";
import type { JobStatus } from "./jobsApi";
import type { Job } from "./jobsApi";

function statusTone(status: string | undefined): "good" | "warn" | "neutral" {
  if (status === "Done" || status === "Invoiced") return "good";
  if (status === "Waiting for parts") return "warn";
  return "neutral";
}

export function ChangeStatusMenu({
  job,
  isStaff,
  isAssignedTechnician,
  onMove,
  busy
}: {
  job: Job;
  isStaff: boolean;
  isAssignedTechnician: boolean;
  onMove: (to: JobStatus) => void;
  busy: boolean;
}) {
  const { t } = useT();
  const moves = allowedMoves({ from: job.status, isStaff, isAssignedTechnician });

  return (
    <div className="ff-status-bar">
      <StatusPill tone={statusTone(job.status)}>{job.status ?? "-"}</StatusPill>
      {moves.length > 0 ? (
        <details className="ds-menu ff-status-menu">
          <summary className="ds-btn ds-btn-secondary ds-btn-sm">{t("status.change")}</summary>
          <div className="ds-menu-list" role="menu">
            {moves.map((to) => (
              <button
                key={to}
                type="button"
                role="menuitem"
                disabled={busy}
                onClick={(event) => {
                  const details = event.currentTarget.closest("details");
                  if (details) details.open = false;
                  onMove(to);
                }}
              >
                {t("status.moveTo")} {to}
              </button>
            ))}
          </div>
        </details>
      ) : null}
    </div>
  );
}

