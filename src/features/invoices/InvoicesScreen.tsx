import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { listInvoices, money } from "./invoicesApi";
import type { Invoice } from "./invoicesApi";

type Props = { onNavigate: (path: string) => void };

const PAGE_SIZE = 25;

function invoiceDate(value: string | undefined): string {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function InvoicesScreen({ onNavigate }: Props) {
  const { t } = useT();
  const query = useQuery({ queryFn: listInvoices, queryKey: ["invoices"] });
  const [filter, setFilter] = useState<"" | "Unpaid" | "Paid">("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const rows = useMemo(() => {
    let items = query.data ?? [];
    if (filter) items = items.filter((invoice) => invoice.status === filter);
    const q = search.trim().toLowerCase();
    if (q) items = items.filter((invoice) =>
      (invoice.number ?? "").toLowerCase().includes(q) || (invoice.customerName ?? "").toLowerCase().includes(q));
    return items;
  }, [query.data, filter, search]);

  const sum = rows.reduce((total, invoice) => total + Number(invoice.total ?? 0), 0);
  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const pageRows = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  return (
    <div className="ds-page">
      <div className="page-header">
        <div>
          <h1>{t("invoices.title")}</h1>
          <p>{t("invoices.subtitle")}</p>
        </div>
      </div>

      <div className="toolbar">
        <input className="ds-input ds-input-sm ff-search" placeholder={t("invoices.search")} value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
        <div className="ds-tabs">
          <button type="button" className={`ds-tab ${filter === "" ? "ds-active" : ""}`} onClick={() => { setFilter(""); setPage(1); }}>{t("invoices.all")}</button>
          <button type="button" className={`ds-tab ${filter === "Unpaid" ? "ds-active" : ""}`} onClick={() => { setFilter("Unpaid"); setPage(1); }}>{t("invoices.unpaid")}</button>
          <button type="button" className={`ds-tab ${filter === "Paid" ? "ds-active" : ""}`} onClick={() => { setFilter("Paid"); setPage(1); }}>{t("invoices.paid")}</button>
        </div>
      </div>

      {query.isError ? (
        <div className="error-state"><span>{t("invoices.loadError")}</span><button className="link-button" type="button" onClick={() => void query.refetch()}>{t("common.retry")}</button></div>
      ) : query.isLoading ? (
        <p className="muted">{t("common.loading")}</p>
      ) : rows.length === 0 ? (
        <div className="empty-state"><h3>{t("invoices.emptyTitle")}</h3><p>{t("invoices.empty")}</p></div>
      ) : (
        <>
          <div className="table-shell">
            <table>
              <thead>
                <tr><th>{t("invoices.colNumber")}</th><th>{t("invoices.colCustomer")}</th><th>{t("invoices.colJob")}</th><th>{t("invoices.colDate")}</th><th>{t("invoices.colTotal")}</th><th>{t("invoices.colStatus")}</th></tr>
              </thead>
              <tbody>
                {pageRows.map((invoice: Invoice) => (
                  <tr key={invoice.itemId} className="is-link" onClick={() => invoice.itemId && onNavigate(`/invoices/${invoice.itemId}`)}>
                    <td className="ff-num">{invoice.number}</td>
                    <td>{invoice.customerName}</td>
                    <td className="muted">{invoice.jobTitle}</td>
                    <td className="ff-num">{invoiceDate(invoice.invoiceDate)}</td>
                    <td className="ff-num">{money(invoice.total)}</td>
                    <td><span className={`pill pill-${invoice.status === "Paid" ? "good" : "warn"}`}>{invoice.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="ff-invoice-summary">
            <span>{t("invoices.showingTotal")}: <b className="ff-num">{money(sum)}</b></span>
            <div className="pagination-controls">
              <button className="ds-btn ds-btn-secondary ds-btn-sm" type="button" disabled={current <= 1} onClick={() => setPage(current - 1)}>{t("common.prev")}</button>
              <span className="ff-num">{current} / {totalPages}</span>
              <button className="ds-btn ds-btn-secondary ds-btn-sm" type="button" disabled={current >= totalPages} onClick={() => setPage(current + 1)}>{t("common.next")}</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
