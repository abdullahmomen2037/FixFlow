import { useT } from "../../lib/i18n/LocalizationProvider";
import { JobForm } from "./JobForm";

type Props = { onNavigate: (path: string) => void };

export function NewJobScreen({ onNavigate }: Props) {
  const { t } = useT();
  return (
    <div className="ds-page">
      <button className="link-button" type="button" onClick={() => onNavigate("/jobs")}>
        &larr; {t("jobs.title")}
      </button>
      <JobForm
        onClose={() => onNavigate("/jobs")}
        onSaved={(jobId) => onNavigate(jobId ? `/jobs/${jobId}` : "/jobs")}
      />
    </div>
  );
}
