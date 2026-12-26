import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useCurrentUser, userDisplayName } from "../profile/useCurrentUser";
import { appRolesFromUser } from "../../lib/roles";
import { appName } from "../../lib/theme";
import { getInvoice, listInvoiceLines, setInvoicePaid, money } from "./invoicesApi";
import { Alert } from "../../shared/ui/Alert";

type Props = { invoiceId: string; onNavigate: (path: string) => void };

function invoiceDate(value: string | undefined): string {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function InvoiceDetailScreen({ invoiceId, onNavigate }: Props) {
  const { t } = useT();
  const queryClient = useQueryClient();
  const me = useCurrentUser();
  const roles = appRolesFromUser(me.data?.data);
  const canManage = roles.includes("dispatcher") || roles.includes("manager");
  const actorName = userDisplayName(me.data?.data) || "";

  const invoiceQuery = useQuery({ queryFn: () => getInvoice(invoiceId), queryKey: ["invoices", invoiceId] });
  const linesQuery = useQuery({ queryFn: () => listInvoiceLines(invoiceId), queryKey: ["invoice-lines", invoiceId] });
  const [banner, setBanner] = useState<string | undefined>();

  const savedParam = new URLSearchParams(window.location.search).get("saved");
  const invoice = invoiceQuery.data;
  const isPaid = invoice?.status === "Paid";

  async function togglePaid() {
    if (!invoice?.itemId) return;
    try {
      await setInvoicePaid(invoice.itemId, !isPaid, actorName);
      setBanner(isPaid ? t("invoice.markedUnpaid").replace("{number}", invoice.number ?? "") : t("invoice.markedPaid").replace("{number}", invoice.number ?? ""));
      void queryClient.invalidateQueries({ queryKey: ["invoices"] });
      void queryClient.invalidateQueries({ queryKey: ["invoices", invoiceId] });
    } catch (caught) {
      setBanner((caught as Error).message || t("common.error"));
    }
  }

  if (invoiceQuery.isLoading) return <div className="ds-page"><p className="muted">{t("common.loading")}</p></div>;
  if (!invoice) return <div className="ds-page"><div className="empty-state"><h3>{t("invoice.notFound")}</h3></div></div>;

  return (
    <div className="ds-page">
      <div className="ff-invoice-toolbar ff-no-print">
        <button className="link-button" type="button" onClick={() => onNavigate("/invoices")}>&larr; {t("invoices.title")}</button>
        <div className="ff-row-end">
          <button className="ds-btn ds-btn-secondary ds-btn-sm" type="button" onClick={() => window.print()}>{t("invoice.print")}</button>
          {canManage ? (
            <button className="ds-btn ds-btn-sm" type="button" onClick={() => void togglePaid()}>{isPaid ? t("invoice.markUnpaid") : t("invoice.markPaid")}</button>
          ) : null}
        </div>
      </div>

      {savedParam ? <div className="ff-no-print"><Alert tone="info">{t("invoice.saved").replace("{number}", savedParam)}</Alert></div> : null}
      {banner ? <div className="ff-no-print"><Alert tone="info">{banner}</Alert></div> : null}

      <article className="ff-invoice-paper">
        <header className="ff-invoice-head">
          <div>
            <h1>{appName}</h1>
            <p className="muted">{t("invoice.docTitle")}</p>
          </div>
          <div className="ff-invoice-meta">
            <div><span className="muted">{t("invoices.colNumber")}</span><b className="ff-num">{invoice.number}</b></div>
            <div><span className="muted">{t("invoices.colDate")}</span><b className="ff-num">{invoiceDate(invoice.invoiceDate)}</b></div>
            <div><span className="muted">{t("invoices.colStatus")}</span><b>{invoice.status}</b></div>
          </div>
        </header>

        <div className="ff-invoice-parties">
          <div>
            <span className="muted ds-label-caps">{t("invoice.billedTo")}</span>
            <p>{invoice.customerName}</p>
          </div>
          <div>
            <span className="muted ds-label-caps">{t("invoice.job")}</span>
            <p>{invoice.jobTitle}</p>
          </div>
        </div>

        <table className="ds-table ff-invoice-table">
          <thead>
            <tr><th>{t("invoice.colDescription")}</th><th>{t("invoice.colQuantity")}</th><th>{t("invoice.colUnitPrice")}</th><th>{t("invoice.colAmount")}</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>{t("invoice.labourLine")}</td>
              <td className="ff-num">{invoice.labourHours ?? 0}h</td>
              <td className="ff-num">{money(invoice.hourlyRate)}</td>
              <td className="ff-num">{money((invoice.labourHours ?? 0) * (invoice.hourlyRate ?? 0))}</td>
            </tr>
            {(linesQuery.data ?? []).map((line) => (
              <tr key={line.itemId}>
                <td>{line.description}</td>
                <td className="ff-num">{line.quantity}</td>
                <td className="ff-num">{money(line.unitPrice)}</td>
                <td className="ff-num">{money((line.quantity ?? 0) * (line.unitPrice ?? 0))}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="ff-totals">
          <div><dt>{t("invoice.subtotal")}</dt><dd className="ff-num">{money(invoice.subtotal)}</dd></div>
          <div><dt>{t("invoice.tax")} ({invoice.taxRate}%)</dt><dd className="ff-num">{money(invoice.taxAmount)}</dd></div>
          <div className="ff-total-row"><dt>{t("invoice.total")}</dt><dd className="ff-num">{money(invoice.total)}</dd></div>
        </dl>

        {isPaid ? (
          <p className="ff-invoice-paid muted">{t("invoice.paidOn")} {invoiceDate(invoice.paidOn)} · {invoice.paidByName}</p>
        ) : null}
      </article>
    </div>
  );
}
