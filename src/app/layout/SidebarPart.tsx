// Ported by Studio from the agreed design .studio/designs/parts/sidebar.html, at the start of a build.
// Its markup, classes and CSS are the design's: wire real data, translation keys, routes and SDK
// actions into it and change nothing visual. Studio writes it again only when the design is redrawn;
// then `git diff` shows what to carry over.
import type { MouseEvent } from "react";
import type { AppRoleSlug } from "../../lib/roles";
import "./SidebarPart.css";

type NavKey = "dashboard" | "dispatch" | "calendar" | "jobs" | "customers" | "parts" | "invoices" | "my-jobs";

const NAV_ITEMS: { key: NavKey; href: string; label: string; roles: AppRoleSlug[] }[] = [
  { key: "dashboard", href: "/dashboard", label: "Dashboard", roles: ["dispatcher", "manager"] },
  { key: "dispatch", href: "/dispatch", label: "Dispatch", roles: ["dispatcher", "manager", "technician"] },
  { key: "calendar", href: "/calendar", label: "Calendar", roles: ["dispatcher", "manager"] },
  { key: "jobs", href: "/jobs", label: "Jobs", roles: ["dispatcher", "manager"] },
  { key: "customers", href: "/customers", label: "Customers", roles: ["dispatcher", "manager", "technician"] },
  { key: "parts", href: "/parts", label: "Parts", roles: ["dispatcher", "manager"] },
  { key: "invoices", href: "/invoices", label: "Invoices", roles: ["dispatcher", "manager"] },
  { key: "my-jobs", href: "/my-jobs", label: "My jobs", roles: ["dispatcher", "manager", "technician"] }
];

function NavIcon({ name }: { name: NavKey }) {
  switch (name) {
    case "dashboard":
      return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" /><rect x="14" y="12" width="7" height="9" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" /></svg>;
    case "dispatch":
      return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="3" y="4" width="5" height="16" rx="1" /><rect x="10" y="4" width="5" height="10" rx="1" /><rect x="17" y="4" width="4" height="13" rx="1" /></svg>;
    case "calendar":
      return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>;
    case "jobs":
      return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" /></svg>;
    case "customers":
      return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a5 5 0 0 1 3.5 6" /></svg>;
    case "parts":
      return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.1-2.1Z" /></svg>;
    case "invoices":
      return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2Z" /><path d="M9 8h6M9 12h6" /></svg>;
    case "my-jobs":
      return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="6" y="3" width="12" height="18" rx="2" /><path d="M10 7h4" /></svg>;
    default:
      return null;
  }
}

export type SidebarProps = {
  activePath?: string;
  onNavigate?: (path: string) => void;
  roles: AppRoleSlug[];
  name: string;
  initials: string;
  roleLabel: string;
  jobCount?: number;
  onSignOut?: () => void;
};

export function SidebarPart({ activePath = "/", onNavigate, roles, name, initials, roleLabel, jobCount, onSignOut }: SidebarProps) {
  const goTo = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };
  const items = NAV_ITEMS.filter((item) => roles.some((role) => item.roles.includes(role)));
  return (
    <div className="studio-part-sidebar" data-part-root="sidebar" style={{ display: "contents" }}>
      <aside className="ff-side">
        <a href="/dashboard" className="ff-side-brand ds-brand-link" data-goto="dashboard" onClick={goTo("/dashboard")}>
          {" "}
          <span className="ff-side-mark" aria-hidden="true">FF</span>
          {" "}
          <span className="ds-brand-text">FixFlow</span>
          {" "}
        </a>
        <nav className="ds-nav" aria-label="Main menu">
          {items.map((item) => {
            const active = activePath === item.href || activePath.startsWith(`${item.href}/`);
            return (
              <a key={item.key} href={item.href} className={`ds-nav-item${active ? " ds-active" : ""}`} data-goto={item.key} aria-current={active ? "page" : undefined} onClick={goTo(item.href)}>
                <NavIcon name={item.key} />
                {item.label}
                {item.key === "jobs" ? (
                  <>
                    <span className="ds-spacer" />
                    {typeof jobCount === "number" ? <span className="ff-side-count">{jobCount}</span> : null}
                  </>
                ) : null}
              </a>
            );
          })}
        </nav>
        <div className="ff-side-foot">
          <div className="ds-user">
            {name ? <span className="ds-avatar">{initials}</span> : null}
            {" "}
            <span className="ds-user-text">
              {name ? <b className="ds-user-name">{name}</b> : null}
              {name && roleLabel ? <span className="ds-user-role">{roleLabel}</span> : null}
            </span>
          </div>
          <a href="/sign-in" className="ds-btn ds-btn-ghost ds-btn-sm" data-goto="sign-in" onClick={(event) => { event.preventDefault(); onSignOut?.(); }}><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 12H3M6 8l-3 4 3 4" /></svg>Sign out</a>
        </div>
      </aside>
    </div>
  );
}
