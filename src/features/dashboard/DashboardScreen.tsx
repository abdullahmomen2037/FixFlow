// Ported by Studio from the agreed design .studio/designs/screens/dashboard.html, at the start of a build.
// Its markup, classes and CSS are the design's: wire real data, translation keys, routes and SDK
// actions into it and change nothing visual.
import type { FormEvent, MouseEvent } from "react";
import { useState } from "react";
import { SidebarPart } from "../../app/layout/SidebarPart";
import { HeaderPart } from "../../app/layout/HeaderPart";
import { useT } from "../../lib/i18n/LocalizationProvider";
import type { AppRoleSlug } from "../../lib/roles";
import { money, shortMoney, rangeLabel, type DashboardModel } from "./dashboardModel";
import "./DashboardScreen.css";

export type DashboardScreenSituation = "normal" | "not-allowed" | "empty" | "error";
export type DashboardRangeKey = "week" | "month" | "lastMonth" | "custom";

export type DashboardShell = {
  roles?: AppRoleSlug[];
  name: string;
  initials: string;
  roleLabel: string;
  jobCount?: number;
  onSignOut?: () => void;
};

export function DashboardScreen({
  situation = "normal",
  data,
  rangeKey = "month",
  rangeText,
  showTechChart = true,
  shell,
  onRetry,
  onRangeChange,
  onApplyCustom,
  onNavigate
}: {
  situation?: DashboardScreenSituation;
  data?: DashboardModel;
  rangeKey?: DashboardRangeKey;
  rangeText?: string;
  showTechChart?: boolean;
  shell?: DashboardShell;
  onRetry?: () => void;
  onRangeChange?: (range: DashboardRangeKey) => void;
  onApplyCustom?: (from: string, to: string) => void;
  onNavigate?: (path: string) => void;
}) {
  const { t } = useT();
  const goTo = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const model = data;
  const tabs: { key: DashboardRangeKey; label: string }[] = [
    { key: "week", label: t("dash.thisWeek") },
    { key: "month", label: t("dash.thisMonth") },
    { key: "lastMonth", label: t("dash.lastMonth") },
    { key: "custom", label: t("dash.custom") }
  ];

  function submit(event: FormEvent) {
    event.preventDefault();
    if (rangeKey === "custom" && onApplyCustom && customFrom && customTo) onApplyCustom(customFrom, customTo);
  }

  return (
    <div className="studio-screen-dashboard" style={{ display: "contents" }}>
      <main data-screen="dashboard">
        <div className="ds-shell tally-shell">
          <SidebarPart
            activePath="/dashboard"
            onNavigate={onNavigate}
            roles={shell?.roles ?? ["manager", "dispatcher"]}
            name={shell?.name ?? ""}
            initials={shell?.initials ?? ""}
            roleLabel={shell?.roleLabel ?? ""}
            jobCount={shell?.jobCount}
            onSignOut={shell?.onSignOut}
          />
          <div className="ds-shell-main">
            <HeaderPart onNavigate={onNavigate} crumb={t("nav.dashboard")} />
            <div className="tally-rule" />
            <div className="tally-crumbs">{t("dash.crumbOverview")} · <b>{t("nav.dashboard")}</b></div>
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
                    <p className="ds-text">{t("dash.notAllowed")}</p>
                    <a href="/my-jobs" className="ds-btn ds-btn-secondary" data-goto="my-jobs" onClick={goTo("/my-jobs")}>{t("dash.goMyJobs")}</a>
                  </div>
                </div>
              </section>
            ) : null}
            {situation === "empty" ? (
              <section data-state="empty">
                <div className="ds-page" style={{ paddingTop: "calc(24px * var(--space-scale, 1))" }}>
                  <div className="ds-page-head">
                    <div>
                      <h1 className="ds-h1">{t("nav.dashboard")}</h1>
                      <p className="ds-text ds-muted" style={{ marginTop: "calc(4px * var(--space-scale, 1))" }}>{t("dash.subtitle")}</p>
                    </div>
                  </div>
                  <div className="ds-empty">
                    <div className="ds-empty-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" style={{ width: "24px", height: "24px" }}>
                        <path d="M4 19h16M7 19V9M12 19V5M17 19v-7" />
                      </svg>
                    </div>
                    <p className="ds-text">{t("dash.empty")}</p>
                    <a href="/jobs" className="ds-btn ds-btn-secondary" data-goto="jobs" onClick={goTo("/jobs")}>{t("dash.openJobs")}</a>
                  </div>
                </div>
              </section>
            ) : null}
            {situation === "error" ? (
              <section data-state="error">
                <div className="ds-page" style={{ paddingTop: "calc(48px * var(--space-scale, 1))" }}>
                  <div className="ds-empty">
                    <div className="ds-empty-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" style={{ width: "24px", height: "24px" }}>
                        <path d="M12 9v4M12 17h.01" />
                        <path d="M10.3 3.9 2.4 18a1.8 1.8 0 0 0 1.6 2.7h16a1.8 1.8 0 0 0 1.6-2.7L13.7 3.9a1.8 1.8 0 0 0-3.1 0Z" />
                      </svg>
                    </div>
                    <p className="ds-text">{t("dash.error")}</p>
                    <button type="button" className="ds-btn ds-btn-secondary" onClick={() => onRetry?.()}>{t("dash.retry")}</button>
                  </div>
                </div>
              </section>
            ) : null}
            {situation === "normal" ? (
              <div>
                <div className="ds-page" style={{ paddingTop: "calc(24px * var(--space-scale, 1))", paddingBottom: "calc(48px * var(--space-scale, 1))" }}>
                  <div className="ds-page-head">
                    <div>
                      <h1 className="ds-h1">{t("nav.dashboard")}</h1>
                      <p className="ds-text ds-muted" style={{ marginTop: "calc(4px * var(--space-scale, 1))" }}>{t("dash.subtitle")}</p>
                    </div>
                    <div className="ds-actions">
                      <a href="/dispatch" className="ds-btn ds-btn-secondary" data-goto="dispatch" onClick={goTo("/dispatch")}>{t("nav.dispatch")}</a>
                      {" "}
                      <a href="/calendar" className="ds-btn ds-btn-secondary" data-goto="calendar" onClick={goTo("/calendar")}>{t("nav.calendar")}</a>
                    </div>
                  </div>
                  <form className="ds-filter-bar" style={{ marginTop: "calc(16px * var(--space-scale, 1))" }} onSubmit={submit}>
                    <div className="ds-tabs" role="tablist" aria-label={t("dash.dateRange")}>
                      {tabs.map((tab) => (
                        <span key={tab.key}>
                          <button
                            type="button"
                            className={`ds-tab ${rangeKey === tab.key ? "ds-active" : ""}`}
                            role="tab"
                            aria-selected={rangeKey === tab.key}
                            onClick={() => onRangeChange?.(tab.key)}
                          >
                            {tab.label}
                          </button>
                          {" "}
                        </span>
                      ))}
                    </div>
                    <span className="ds-spacer" />
                    {" "}
                    {rangeKey === "custom" ? (
                      <span style={{ display: "inline-flex", gap: "6px" }}>
                        <input className="ds-input ds-input-sm" type="date" value={customFrom} onChange={(event) => setCustomFrom(event.target.value)} />
                        <input className="ds-input ds-input-sm" type="date" value={customTo} onChange={(event) => setCustomTo(event.target.value)} />
                      </span>
                    ) : (
                      <span className="ds-muted" style={{ fontFamily: "var(--font-sans)", fontSize: "12px" }}>{rangeText}</span>
                    )}
                    {" "}
                    <button className="ds-btn ds-btn-sm" type="submit">{t("dash.apply")}</button>
                  </form>
                  <div className="tally-figs">
                    <div className="tally-fig">
                      <span className="tally-fig-label">{t("dash.openJobs")}</span>
                      {" "}
                      <span className="tally-fig-value">{model?.openJobs ?? 0}</span>
                      {" "}
                      <span className="tally-fig-note">{t("dash.openNote")}</span>
                    </div>
                    <div className="tally-fig">
                      <span className="tally-fig-label">{t("dash.overdueJobs")}</span>
                      {" "}
                      <span className="tally-fig-value">{model?.overdueJobs ?? 0}<span className="tally-fig-unit">{t("dash.jobsUnit")}</span></span>
                      {" "}
                      <span className="tally-fig-note">
                        <a href="/jobs" data-goto="jobs" onClick={goTo("/jobs")}>{t("dash.pastDue")}</a>
                      </span>
                    </div>
                    <div className="tally-fig">
                      <span className="tally-fig-label">{t("dash.avgFinish")}</span>
                      {" "}
                      <span className="tally-fig-value">{model?.avgFinishDays ?? "0.0"}<span className="tally-fig-unit">{t("dash.daysUnit")}</span></span>
                      {" "}
                      <span className="tally-fig-note">{t("dash.avgNote")}</span>
                    </div>
                    <div className="tally-fig">
                      <span className="tally-fig-label">{t("dash.revenue")}</span>
                      {" "}
                      <span className="tally-fig-value">{money(model?.revenue ?? 0)}</span>
                      {" "}
                      <span className="tally-fig-note">{t("dash.revenueNote")}</span>
                    </div>
                  </div>
                  <div className="tally-charts">
                    <section className="tally-panel">
                      <div className="tally-panel-head">
                        <h2>{t("dash.revenueByMonth")}</h2>
                        <span className="tally-sub">{t("dash.revenueSub")}</span>
                        {" "}
                        <span className="ds-spacer" />
                        {" "}
                        <a href="/invoices" className="ds-btn ds-btn-ghost ds-btn-sm" data-goto="invoices" onClick={goTo("/invoices")}>{t("dash.allInvoices")}</a>
                      </div>
                      <div className="tally-bars" aria-hidden="true">
                        {(model?.months ?? []).map((bar, index, all) => (
                          <div key={bar.label + index} className={`tally-bar ${index === all.length - 1 ? "last" : ""}`} style={{ height: "100%" }}>
                            <span className="tally-bar-val">{shortMoney(bar.amount)}</span>
                            {" "}
                            <i style={{ height: `${bar.heightPercent}%` }} />
                          </div>
                        ))}
                      </div>
                      <div className="tally-axis">
                        {(model?.months ?? []).map((bar, index) => (
                          <span key={bar.label + index}>{bar.label}</span>
                        ))}
                      </div>
                    </section>
                    {showTechChart ? (
                      <section className="tally-panel">
                        <div className="tally-panel-head">
                          <h2>{t("dash.jobsPerTech")}</h2>
                          <span className="tally-sub">{t("dash.inRange")}</span>
                        </div>
                        <div className="tally-techs">
                          {(model?.techs ?? []).map((tech) => (
                            <div key={tech.name} className="tally-tech">
                              <span className={`tally-tech-name ${tech.name === "Unassigned" ? "ds-muted" : ""}`}>{tech.name === "Unassigned" ? t("dash.unassigned") : tech.name}</span>
                              <div className="tally-tech-track">
                                <i style={{ width: `${tech.widthPercent}%` }} />
                              </div>
                              <span className="tally-tech-num">{tech.count}</span>
                            </div>
                          ))}
                        </div>
                      </section>
                    ) : null}
                  </div>
                  <div className="ds-table-card tally-table-card">
                    <div className="ds-table-card-head">
                      <h2 className="ds-h3">{t("dash.overdueJobs")}</h2>
                      <div className="ds-actions">
                        <a href="/jobs" className="ds-btn ds-btn-ghost ds-btn-sm" data-goto="jobs" onClick={goTo("/jobs")}>{t("dash.allJobs")}</a>
                      </div>
                    </div>
                    <div className="ds-table-wrap">
                      <table className="ds-table ds-table-compact">
                        <thead>
                          <tr>
                            <th>{t("job.colTitle")}</th>
                            <th>{t("job.fieldCustomer")}</th>
                            <th>{t("job.colTechnician")}</th>
                            <th>{t("job.colDue")}</th>
                            <th style={{ textAlign: "right" }}>{t("job.colStatus")}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(model?.overdue ?? []).map((job, index) => (
                            <tr key={job.itemId ?? index}>
                              <td>{job.title}</td>
                              <td>{job.customerName}</td>
                              <td className={job.technicianName ? undefined : "ds-muted"}>{job.technicianName || t("job.unassigned")}</td>
                              <td className="tally-mono" style={{ whiteSpace: "nowrap" }}>{formatDue(job.dueDate)}</td>
                              <td style={{ textAlign: "right" }}>
                                <span className={`ds-badge ${badgeFor(job.status)}`}>{job.status}</span>
                              </td>
                            </tr>
                          ))}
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

function formatDue(value: string | undefined): string {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function badgeFor(status: string | undefined): string {
  if (status === "In progress") return "ds-badge-danger";
  if (status === "Waiting for parts") return "ds-badge-warning";
  if (status === "Assigned") return "ds-badge-info";
  return "ds-badge-quiet";
}

export { rangeLabel };
