import { Lock } from "lucide-react";
import { useNavigate } from "../../lib/useNavigate";
import { useAuth } from "../../app/providers/AuthProvider";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { SignedOutFrame } from "../../app/layout/AppShell";

/** Signed in but with none of FixFlow's roles. */
export function NotAllowedPage() {
  const { t } = useT();
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <SignedOutFrame>
      <div className="auth-card">
        <div className="auth-brand">
          <span className="auth-brand-mark" aria-hidden="true">FF</span>
          <span>{t("app.name")}</span>
        </div>
        <h1>{t("access.deniedTitle")}</h1>
        <p>{t("access.denied")}</p>
        <button
          className="ds-btn ds-btn-secondary auth-submit"
          type="button"
          onClick={() => { void logout().finally(() => navigate("/login")); }}
        >
          {t("nav.logout")}
        </button>
        <span className="muted" aria-hidden="true" style={{ display: "none" }}>
          <Lock size={14} />
        </span>
      </div>
    </SignedOutFrame>
  );
}
