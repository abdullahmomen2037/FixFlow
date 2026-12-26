import { useEffect, useState } from "react";
import { useAuth } from "../../app/providers/AuthProvider";
import { useNavigate } from "../../lib/useNavigate";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useSignupOn } from "../../lib/useSignupOn";
import { LoadingScreen } from "../../shared/ui/LoadingScreen";
import { Alert } from "../../shared/ui/Alert";
import { SignedOutFrame } from "../../app/layout/AppShell";

/** Signed-out landing: one "Sign in" button that opens the hosted page. */
export function MarketingHome({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { status, login } = useAuth();
  const navigate = useNavigate();
  const { t } = useT();
  const signupOn = useSignupOn();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    if (status === "authenticated") navigate("/dashboard");
  }, [status, navigate]);

  if (status === "authenticated") return <LoadingScreen />;

  async function handleSignIn() {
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

  void onNavigate;

  return (
    <SignedOutFrame>
      <div className="auth-card">
        <div className="auth-brand">
          <span className="auth-brand-mark" aria-hidden="true">FF</span>
          <span>{t("app.name")}</span>
        </div>
        <h1>{t("auth.signInTitle")}</h1>
        <p>{t("auth.signInSubtitle")}</p>
        {error ? <Alert tone="error">{error}</Alert> : null}
        <button className="ds-btn auth-submit" type="button" disabled={pending} onClick={handleSignIn}>
          {pending ? t("auth.redirecting") : signupOn ? t("auth.signInOrCreate") : t("auth.signIn")}
        </button>
      </div>
    </SignedOutFrame>
  );
}
