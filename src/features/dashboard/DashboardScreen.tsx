// Ported by Studio from the agreed design .studio/designs/screens/dashboard.html, at the start of a build.
// Its markup, classes and CSS are the design's: wire real data, translation keys, routes and SDK
// actions into it and change nothing visual. Studio writes it again only when the design is redrawn;
// then `git diff` shows what to carry over.
import type { MouseEvent } from "react";
import { SidebarPart } from "../../app/layout/SidebarPart";
import { HeaderPart } from "../../app/layout/HeaderPart";
import "./DashboardScreen.css";

/** The situations the design shows: the screen as it usually is, then each one drawn. Show the one the real data or request is in. */
export type DashboardScreenSituation = "normal" | "not-allowed" | "empty";

export function DashboardScreen({ situation = "normal", onNavigate }: { situation?: DashboardScreenSituation; onNavigate?: (path: string) => void }) {
  const goTo = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };
  return (
    <div className="studio-screen-dashboard" style={{ display: "contents" }}>
      <main data-screen="dashboard">
        <div className="ds-shell tally-shell">
          <SidebarPart onNavigate={onNavigate} />
          <div className="ds-shell-main">
            <HeaderPart onNavigate={onNavigate} />
            <div className="tally-top">
              <span className="tally-crumbs">Overview · <b>Dashboard</b></span>
              <div className="ds-theme-switch" role="group" aria-label="Colour mode">
                <button className="ds-active" aria-label="Light">
                  {" "}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.5 4.5l1.5 1.5M18 18l1.5 1.5M4.5 19.5 6 18M18 6l1.5-1.5" />
                  </svg>
                  {" "}
                </button>
                {" "}
                <button aria-label="Dark">
                  {" "}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
                  </svg>
                  {" "}
                </button>
                {" "}
                <button aria-label="Auto">
                  {" "}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                    <circle cx="12" cy="12" r="8" />
                    <path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" />
                  </svg>
                  {" "}
                </button>
              </div>
            </div>
            {situation === "not-allowed" ? (
              <section data-state="not-allowed">
                <div className="ds-page" style={{ paddingTop: "calc(48px * var(--space-scale, 1))" }}>
                  <div className="ds-empty">
                    <div className="ds-empty-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" style={{ width: "24px", height: "24px" }}>
                        <rect x="4" y="11" width="16" height="10" rx="2" />
                        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                      </svg>
                    </div>
                    <p className="ds-text">This page is for managers.</p>
                    <a href="/my-jobs" className="ds-btn ds-btn-secondary" data-goto="my-jobs" onClick={goTo("/my-jobs")}>Go to My jobs</a>
                  </div>
                </div>
              </section>
            ) : null}
            {situation === "empty" ? (
              <section data-state="empty">
                <div className="ds-page" style={{ paddingTop: "calc(24px * var(--space-scale, 1))" }}>
                  <div className="ds-page-head">
                    <div>
                      <h1 className="ds-h1">Dashboard</h1>
                      <p className="ds-text ds-muted" style={{ marginTop: "calc(4px * var(--space-scale, 1))" }}>The last 30 days, worked out from jobs and invoices.</p>
                    </div>
                  </div>
                  <div className="ds-empty">
                    <div className="ds-empty-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" style={{ width: "24px", height: "24px" }}>
                        <path d="M4 19h16M7 19V9M12 19V5M17 19v-7" />
                      </svg>
                    </div>
                    <p className="ds-text">Nothing in this date range yet.</p>
                    <a href="/jobs" className="ds-btn ds-btn-secondary" data-goto="jobs" onClick={goTo("/jobs")}>Open jobs</a>
                  </div>
                </div>
              </section>
            ) : null}
            {situation !== "not-allowed" && situation !== "empty" ? (
              <div>
                <div className="ds-page" style={{ paddingTop: "calc(24px * var(--space-scale, 1))", paddingBottom: "calc(48px * var(--space-scale, 1))" }}>
                  <div className="ds-page-head">
                    <div>
                      <h1 className="ds-h1">Dashboard</h1>
                      <p className="ds-text ds-muted" style={{ marginTop: "calc(4px * var(--space-scale, 1))" }}>The last 30 days, worked out from jobs and invoices.</p>
                    </div>
                    <div className="ds-actions">
                      <a href="/dispatch" className="ds-btn ds-btn-secondary" data-goto="dispatch" onClick={goTo("/dispatch")}>Dispatch</a>
                      {" "}
                      <a href="/calendar" className="ds-btn ds-btn-secondary" data-goto="calendar" onClick={goTo("/calendar")}>Calendar</a>
                    </div>
                  </div>
                  <form className="ds-filter-bar" style={{ marginTop: "calc(16px * var(--space-scale, 1))" }}>
                    <div className="ds-tabs" role="tablist" aria-label="Date range">
                      <button className="ds-tab" role="tab" aria-selected="false">This week</button>
                      {" "}
                      <button className="ds-tab ds-active" role="tab" aria-selected="true">This month</button>
                      {" "}
                      <button className="ds-tab" role="tab" aria-selected="false">Last month</button>
                      {" "}
                      <button className="ds-tab" role="tab" aria-selected="false">Custom</button>
                    </div>
                    <span className="ds-spacer" />
                    {" "}
                    <span className="ds-muted" style={{ fontFamily: "var(--font-sans)", fontSize: "12px" }}>1 Oct 2025 – 31 Oct 2025</span>
                    {" "}
                    <button className="ds-btn ds-btn-sm" type="submit">Apply</button>
                  </form>
                  <div className="tally-figs">
                    <div className="tally-fig">
                      <span className="tally-fig-label">Open jobs</span>
                      {" "}
                      <span className="tally-fig-value" data-sample="Open jobs">27</span>
                      {" "}
                      <span className="tally-fig-note">Not yet Done or Invoiced</span>
                    </div>
                    <div className="tally-fig">
                      <span className="tally-fig-label">Overdue jobs</span>
                      {" "}
                      <span className="tally-fig-value" data-sample="Overdue jobs">4<span className="tally-fig-unit">jobs</span></span>
                      {" "}
                      <span className="tally-fig-note">
                        <a href="/jobs" data-goto="jobs" onClick={goTo("/jobs")}>Past due and still open</a>
                      </span>
                    </div>
                    <div className="tally-fig">
                      <span className="tally-fig-label">Average time to finish</span>
                      {" "}
                      <span className="tally-fig-value" data-sample="Average time to finish">2.4<span className="tally-fig-unit">days</span></span>
                      {" "}
                      <span className="tally-fig-note">From job created to Done</span>
                    </div>
                    <div className="tally-fig">
                      <span className="tally-fig-label">Revenue</span>
                      {" "}
                      <span className="tally-fig-value" data-sample="Revenue">€4,860.00</span>
                      {" "}
                      <span className="tally-fig-note">Paid invoices, this month</span>
                    </div>
                  </div>
                  <div className="tally-charts">
                    <section className="tally-panel">
                      <div className="tally-panel-head">
                        <h2>Revenue by month</h2>
                        <span className="tally-sub">Paid invoices · last 6 months</span>
                        {" "}
                        <span className="ds-spacer" />
                        {" "}
                        <a href="/invoices" className="ds-btn ds-btn-ghost ds-btn-sm" data-goto="invoices" onClick={goTo("/invoices")}>All invoices</a>
                      </div>
                      <div className="tally-bars" aria-hidden="true">
                        <div className="tally-bar" style={{ height: "100%" }}>
                          <span className="tally-bar-val" data-sample="">€2,640</span>
                          {" "}
                          <i style={{ height: "54%" }} />
                        </div>
                        <div className="tally-bar" style={{ height: "100%" }}>
                          <span className="tally-bar-val" data-sample="">€3,120</span>
                          {" "}
                          <i style={{ height: "64%" }} />
                        </div>
                        <div className="tally-bar" style={{ height: "100%" }}>
                          <span className="tally-bar-val" data-sample="">€1,980</span>
                          {" "}
                          <i style={{ height: "41%" }} />
                        </div>
                        <div className="tally-bar" style={{ height: "100%" }}>
                          <span className="tally-bar-val" data-sample="">€4,200</span>
                          {" "}
                          <i style={{ height: "86%" }} />
                        </div>
                        <div className="tally-bar" style={{ height: "100%" }}>
                          <span className="tally-bar-val" data-sample="">€3,480</span>
                          {" "}
                          <i style={{ height: "71%" }} />
                        </div>
                        <div className="tally-bar last" style={{ height: "100%" }}>
                          <span className="tally-bar-val" data-sample="">€4,860</span>
                          {" "}
                          <i style={{ height: "100%" }} />
                        </div>
                      </div>
                      <div className="tally-axis">
                        <span>May</span>
                        <span>Jun</span>
                        <span>Jul</span>
                        <span>Aug</span>
                        <span>Sep</span>
                        <span>Oct</span>
                      </div>
                    </section>
                    <section className="tally-panel">
                      <div className="tally-panel-head">
                        <h2>Jobs per technician</h2>
                        <span className="tally-sub">In range</span>
                      </div>
                      <div className="tally-techs">
                        <div className="tally-tech">
                          <span className="tally-tech-name" data-sample="Staff#1.name">Sam Pike</span>
                          <div className="tally-tech-track">
                            <i style={{ width: "100%" }} />
                          </div>
                          <span className="tally-tech-num" data-sample="">9</span>
                        </div>
                        <div className="tally-tech">
                          <span className="tally-tech-name" data-sample="Staff#2.name">Ada Nunes</span>
                          <div className="tally-tech-track">
                            <i style={{ width: "78%" }} />
                          </div>
                          <span className="tally-tech-num" data-sample="">7</span>
                        </div>
                        <div className="tally-tech">
                          <span className="tally-tech-name" data-sample="Staff#3.name">Ray Okoro</span>
                          <div className="tally-tech-track">
                            <i style={{ width: "55%" }} />
                          </div>
                          <span className="tally-tech-num" data-sample="">5</span>
                        </div>
                        <div className="tally-tech">
                          <span className="tally-tech-name ds-muted">Unassigned</span>
                          <div className="tally-tech-track">
                            <i style={{ width: "22%" }} />
                          </div>
                          <span className="tally-tech-num" data-sample="">2</span>
                        </div>
                      </div>
                    </section>
                  </div>
                  <div className="ds-table-card tally-table-card">
                    <div className="ds-table-card-head">
                      <h2 className="ds-h3">Overdue jobs</h2>
                      <div className="ds-actions">
                        <a href="/jobs" className="ds-btn ds-btn-ghost ds-btn-sm" data-goto="jobs" onClick={goTo("/jobs")}>All jobs</a>
                      </div>
                    </div>
                    <div className="ds-table-wrap">
                      <table className="ds-table ds-table-compact">
                        <thead>
                          <tr>
                            <th>Job</th>
                            <th>Customer</th>
                            <th>Technician</th>
                            <th>Due date</th>
                            <th style={{ textAlign: "right" }}>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td data-sample="Job#4.title">Lift 2 door sensor fault</td>
                            <td data-sample="Job#4.customer">Civic Lifts</td>
                            <td data-sample="Job#4.technician">Ada Nunes</td>
                            <td className="tally-mono" style={{ whiteSpace: "nowrap" }} data-sample="Job#4.dueDate">20 Oct 2025</td>
                            <td style={{ textAlign: "right" }}>
                              <span className="ds-badge ds-badge-danger">In progress</span>
                            </td>
                          </tr>
                          <tr>
                            <td data-sample="Job#6.title">Generator won't hold load</td>
                            <td data-sample="Job#6.customer">Marlow Cold Store</td>
                            <td data-sample="Job#6.technician">Ray Okoro</td>
                            <td className="tally-mono" style={{ whiteSpace: "nowrap" }} data-sample="Job#6.dueDate">21 Oct 2025</td>
                            <td style={{ textAlign: "right" }}>
                              <span className="ds-badge ds-badge-warning">Waiting for parts</span>
                            </td>
                          </tr>
                          <tr>
                            <td data-sample="Job#8.title">Split unit icing over</td>
                            <td data-sample="Job#8.customer">Northgate Estates</td>
                            <td data-sample="Job#8.technician">Sam Pike</td>
                            <td className="tally-mono" style={{ whiteSpace: "nowrap" }} data-sample="Job#8.dueDate">22 Oct 2025</td>
                            <td style={{ textAlign: "right" }}>
                              <span className="ds-badge ds-badge-info">Assigned</span>
                            </td>
                          </tr>
                          <tr>
                            <td data-sample="Job#9.title">Quarterly AC service, rooftop units</td>
                            <td data-sample="Job#9.customer">Pier 9 Hotel</td>
                            <td className="ds-muted">Unassigned</td>
                            <td className="tally-mono" style={{ whiteSpace: "nowrap" }} data-sample="Job#9.dueDate">23 Oct 2025</td>
                            <td style={{ textAlign: "right" }}>
                              <span className="ds-badge ds-badge-quiet">New</span>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </main>
    </div>
  );
}
