import { Home } from "lucide-react";
import { useT } from "../../lib/i18n/LocalizationProvider";

export function NotFoundPage({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const { t } = useT();
  return (
    <div className="ds-page">
      <div className="empty-state">
        <h3>{t("notFound.title")}</h3>
        <p>{t("notFound.message")}</p>
        <button
          className="ds-btn ds-btn-secondary ds-btn-sm"
          type="button"
          onClick={() => onNavigate?.("/")}
        >
          <Home size={16} /> {t("notFound.home")}
        </button>
      </div>
    </div>
  );
}
