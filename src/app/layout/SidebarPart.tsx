// Ported by Studio from the agreed design .studio/designs/parts/sidebar.html; wired with the app's real
// navigation, the signed-in person and their roles. The markup, classes and CSS are the design's.
import type { MouseEvent } from "react";
import type { AppRoleSlug } from "../../lib/roles";
import { useT } from "../../lib/i18n/LocalizationProvider";
import type { TranslationKey } from "../../lib/i18n/dictionary";
import "./SidebarPart.css";

export type NavItem = { href: string; labelKey: TranslationKey; roles: AppRoleSlug[] };

const ICONS: Record<string, JSX.Element> = {
  "/dashboard": <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" /><rect x="14" y="12" width="7" height="9" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" /></svg>,
  "/dispatch": <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="3" y="4" width="5" height="16" rx="1" /><rect x="10" y="4" width="5" height="10" rx="1" /><rect x="17" y="4" width="4" height="13" rx="1" /></svg>,
  "/calendar": <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>,
  "/jobs": <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" /></svg>,
  "/customers": <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a5 5 0 0 1 3.5 6" /></svg>,
  "/parts": <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.1-2.1Z" /></svg>,
  "/invoices": <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2Z" /><path d="M9 8h6M9 12h6" /></svg>,
  "/my-jobs": <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="6" y="3" width="12" height="18" rx="2" /><path d="M10 7h4" /></svg>
};

export function SidebarPart({
  activePath = "/",
  onNavigate,
  name = "Signed in",
  role = "",
  initials = "FF",
  jobCount,
  onSignOut
}: {
  activePath?: string;
  onNavigate?: (path: string) => void;
  name?: string;
  role?: string;
  initials?: string;
  jobCount?: number;
  onSignOut?: () => void;
}) {
  const { t } = useT();
  const roles = role.split(", ").map((text) => text.toLowerCase()).filter(Boolean) as AppRoleSlug[];
  const goTo = (path: string) => (event: MouseEvent) => {
    event.preventDefault();
    onNavigate?.(path);
  };
  const items: NavItem[] = NAV_ITEMS.filter((item) => item.roles.some((entry) => roles.includes(entry)));

  return (
    <div className="studio-part-sidebar" data-part-root="sidebar" style={{ display: "contents" }}>
      <aside className="ff-side">
        <a href="/" className="ff-side-brand ds-brand-link" onClick={goTo("/")}>
          {" "}
          <span className="ff-side-mark" aria-hidden="true">FF</span>
          {" "}
          <span className="ds-brand-text">{t("app.name")}</span>
          {" "}
        </a>
        <nav className="ds-nav" aria-label={t("nav.mainMenu")}>
          {items.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`ds-nav-item ${activePath === item.href || activePath.startsWith(`${item.href}/`) ? "ds-active" : ""}`}
              onClick={goTo(item.href)}
            >
              {ICONS[item.href]}
              {t(item.labelKey)}
              {item.href === "/jobs" && jobCount ? (<><span className="ds-spacer" /><span className="sidebar-badge">{jobCount}</span></>) : null}
            </a>
          ))}
        </nav>
        <div className="ff-side-foot">
          <div className="ds-user">
            <span className="ds-avatar">{initials}</span>
            {" "}
            <span className="ds-user-text">
              <b className="ds-user-name">{name}</b>
              <span className="ds-user-role">{role}</span>
            </span>
          </div>
          <a href="/" className="ds-btn ds-btn-ghost ds-btn-sm" onClick={onSignOut ? (event) => { event.preventDefault(); onSignOut(); } : goTo("/")}>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 12H3M6 8l-3 4 3 4" /></svg>
            {t("nav.logout")}
          </a>
        </div>
      </aside>
    </div>
  );
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", labelKey: "nav.dashboard", roles: ["dispatcher", "manager"] },
  { href: "/dispatch", labelKey: "nav.dispatch", roles: ["dispatcher", "manager", "technician"] },
  { href: "/calendar", labelKey: "nav.calendar", roles: ["dispatcher", "manager", "technician"] },
  { href: "/jobs", labelKey: "nav.jobs", roles: ["dispatcher", "manager"] },
  { href: "/customers", labelKey: "nav.customers", roles: ["dispatcher", "manager", "technician"] },
  { href: "/parts", labelKey: "nav.parts", roles: ["dispatcher", "manager", "technician"] },
  { href: "/invoices", labelKey: "nav.invoices", roles: ["dispatcher", "manager", "technician"] },
  { href: "/my-jobs", labelKey: "nav.myJobs", roles: ["dispatcher", "manager", "technician"] }
];

