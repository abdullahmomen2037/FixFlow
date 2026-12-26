import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../app/providers/AuthProvider";
import { completeLogin } from "../../lib/blocks/auth";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { Alert } from "../../shared/ui/Alert";
import { LoadingScreen } from "../../shared/ui/LoadingScreen";

export function CallbackPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { refresh } = useAuth();
  const { t } = useT();
  const [error, setError] = useState<string | undefined>();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    void (async () => {
      const result = await completeLogin(window.location.href);
      if (!result.ok) {
        setError(result.message || t("auth.failed"));
        return;
      }
      await refresh();
      onNavigate(result.returnTo || "/");
    })();
  }, [onNavigate, refresh, t]);

  if (error) {
    return (
      <div className="auth-screen">
        <div className="auth-main">
          <div className="auth-card">
            <h1>{t("auth.failed")}</h1>
            <Alert tone="error">{error}</Alert>
            <button className="ds-btn auth-submit" type="button" onClick={() => onNavigate("/login")}>{t("auth.back")}</button>
          </div>
        </div>
      </div>
    );
  }

  return <LoadingScreen />;
}
