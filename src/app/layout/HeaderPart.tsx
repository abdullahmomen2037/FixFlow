// Ported by Studio from the agreed design .studio/designs/parts/header.html; wired with the app's real
// navigation, current page and the account menu. The markup, classes and CSS are the design's.
import type { MouseEvent } from "react";
import { useT } from "../../lib/i18n/LocalizationProvider";
import type { TranslationKey } from "../../lib/i18n/dictionary";
import { ThemeSwitch } from "./ThemeSwitch";
import type { NavItem } from "./SidebarPart";
import "./HeaderPart.css";

const NAV: (NavItem & { roles: string[] })[] = [
  { href: "/dashboard", labelKey: "nav.dashboard", roles: ["dispatcher", "manager"] },
  { href: "/dispatch", labelKey: "nav.dispatch", roles: ["dispatcher", "manager", "technician"] },
  { href: "/calendar", labelKey: "nav.calendar", roles: ["dispatcher", "manager", "technician"] },
  { href: "/jobs", labelKey: "nav.jobs", roles: ["dispatcher", "manager"] },
  { href: "/customers", labelKey: "nav.customers", roles: ["dispatcher", "manager", "technician"] },
  { href: "/parts", labelKey: "nav.parts", roles: ["dispatcher", "manager", "technician"] },
  { href: "/invoices", labelKey: "nav.invoices", roles: ["dispatcher", "manager", "technician"] },
  { href: "/my-jobs", labelKey: "nav.myJobs", roles: ["dispatcher", "manager", "technician"] }
];

export function HeaderPart({
  onNavigate,
  crumb,
  onSignOut,
  roles
}: {
  onNavigate?: (path: string) => void;
  crumb?: string;
  onSignOut?: () => void;
  roles?: string[];
  name?: string;
}) {
  const { t } = useT();
  const goTo = (path: string) => (event: MouseEvent) => {
    event.preventDefault();
    onNavigate?.(path);
  };
  const items = NAV.filter((item) => !roles || roles.length === 0 || item.roles.some((entry) => roles.includes(entry)));

  return (
    <div className="studio-part-header" data-part-root="header" style={{ display: "contents" }}>
      <header className="ff-header ff-header-rule">
        <div className="ds-bar">
          <details className="ds-menu ds-only-narrow">
            <summary className="ds-menu-button" aria-label={t("nav.openMenu")}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </summary>
            <div className="ds-menu-list">
              {items.map((item) => (
                <a key={item.href} href={item.href} onClick={goTo(item.href)}>{t(item.labelKey as TranslationKey)}</a>
              ))}
              {onSignOut ? <a href="/" onClick={(event) => { event.preventDefault(); onSignOut(); }}>{t("nav.logout")}</a> : null}
              <ThemeSwitch />
            </div>
          </details>
          <a href="/" className="ds-brand-link ds-only-narrow" onClick={goTo("/")}>
            <span className="ds-brand-text">{t("app.name")}</span>
          </a>
          {" "}
          <span className="ff-header-crumb">{crumb ?? t("app.name")}</span>
          {" "}
          <span className="ds-spacer" />
          <ThemeSwitch className="ds-only-wide" />
        </div>
      </header>
    </div>
  );
}
