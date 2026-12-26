// Ported by Studio from the agreed design .studio/designs/parts/sidebar.html, at the start of a build.
// Its markup, classes and CSS are the design's: wire real data, translation keys, routes and SDK
// actions into it and change nothing visual. Studio writes it again only when the design is redrawn;
// then `git diff` shows what to carry over.
import type { MouseEvent } from "react";
import "./SidebarPart.css";

export function SidebarPart({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const goTo = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };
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
          <a href="/dashboard" className="ds-nav-item" data-goto="dashboard" onClick={goTo("/dashboard")}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" /><rect x="14" y="12" width="7" height="9" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" /></svg>Dashboard</a>
          {" "}
          <a href="/dispatch" className="ds-nav-item ds-active" data-goto="dispatch" onClick={goTo("/dispatch")}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="3" y="4" width="5" height="16" rx="1" /><rect x="10" y="4" width="5" height="10" rx="1" /><rect x="17" y="4" width="4" height="13" rx="1" /></svg>Dispatch</a>
          {" "}
          <a href="/calendar" className="ds-nav-item" data-goto="calendar" onClick={goTo("/calendar")}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>Calendar</a>
          {" "}
          <a href="/jobs" className="ds-nav-item" data-goto="jobs" onClick={goTo("/jobs")}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" /></svg>Jobs<span className="ds-spacer" /><span className="ff-side-count" data-sample="">12</span></a>
          {" "}
          <a href="/customers" className="ds-nav-item" data-goto="customers" onClick={goTo("/customers")}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a5 5 0 0 1 3.5 6" /></svg>Customers</a>
          {" "}
          <a href="/parts" className="ds-nav-item" data-goto="parts" onClick={goTo("/parts")}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.1-2.1Z" /></svg>Parts</a>
          {" "}
          <a href="/invoices" className="ds-nav-item" data-goto="invoices" onClick={goTo("/invoices")}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2Z" /><path d="M9 8h6M9 12h6" /></svg>Invoices</a>
          {" "}
          <a href="/my-jobs" className="ds-nav-item" data-goto="my-jobs" onClick={goTo("/my-jobs")}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="6" y="3" width="12" height="18" rx="2" /><path d="M10 7h4" /></svg>My jobs</a>
        </nav>
        <div className="ff-side-foot">
          <div className="ds-user">
            <span className="ds-avatar" data-sample="">MH</span>
            {" "}
            <span className="ds-user-text">
              <b className="ds-user-name" data-sample="me.name">Mira Hald</b>
              <span className="ds-user-role" data-sample="me.role">Manager</span>
            </span>
          </div>
          <a href="/sign-in" className="ds-btn ds-btn-ghost ds-btn-sm" data-goto="sign-in" onClick={goTo("/sign-in")}><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 12H3M6 8l-3 4 3 4" /></svg>Sign out</a>
        </div>
      </aside>
    </div>
  );
}
