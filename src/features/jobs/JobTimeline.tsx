import { useT } from "../../lib/i18n/LocalizationProvider";
import type { TimelineEntry } from "./timelineApi";

function formatWhen(value: string | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function JobTimeline({ entries }: { entries: TimelineEntry[] }) {
  const { t } = useT();
  if (entries.length === 0) {
    return <div className="empty-state"><p>{t("timeline.empty")}</p></div>;
  }
  return (
    <ol className="ff-timeline">
      {entries.map((entry) => (
        <li key={entry.itemId} className="ff-timeline-row">
          <span className="ff-timeline-dot" aria-hidden="true" />
          <div className="ff-timeline-body">
            <p className="ff-timeline-text">{entry.text}</p>
            <p className="ff-timeline-meta muted">
              {entry.actorName || "-"} · {formatWhen(entry.createdAt)}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
