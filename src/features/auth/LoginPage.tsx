import { LogIn } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../app/providers/AuthProvider";
import { isLoginConfigured } from "../../lib/blocks/config";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useSignupOn } from "../../lib/useSignupOn";
import { Alert } from "../../shared/ui/Alert";
import { SignedOutFrame } from "../../app/layout/AppShell";

export function LoginPage() {
  const { login } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const { t } = useT();
  const configured = isLoginConfigured();
  const signupOn = useSignupOn();
  const label = signupOn ? t("auth.signInOrCreate") : t("auth.signIn");

  async function handleLogin() {
    setError(undefined);
    setPending(true);
    try {
      await login("/");
    } catch (caught) {
      console.error("Sign-in could not start", caught);
      setError(t("auth.openFailed"));
      setPending(false);
    }
  }

  return (
    <SignedOutFrame>
      <div className="auth-card">
        <div className="auth-brand">
          <span className="auth-brand-mark" aria-hidden="true">FF</span>
          <span>{t("app.name")}</span>
        </div>
        <h1>{t("auth.signInTitle")}</h1>
        <p>{t("auth.signInSubtitle")}</p>
        {!configured ? <Alert tone="warn">{t("auth.notConfigured")}</Alert> : null}
        {error ? <Alert tone="error">{error}</Alert> : null}
        <button className="ds-btn auth-submit" type="button" disabled={!configured || pending} onClick={handleLogin}>
          <LogIn size={16} /> {pending ? t("auth.redirecting") : label}
        </button>
      </div>
    </SignedOutFrame>
  );
}
