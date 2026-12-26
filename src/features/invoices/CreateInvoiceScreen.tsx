import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useCurrentUser, userDisplayName } from "../profile/useCurrentUser";
import { appRolesFromUser } from "../../lib/roles";
import { getJob, setJobStatus } from "../jobs/jobsApi";
import { writeTimeline } from "../jobs/timelineApi";
import { listHours, listPartsUsed, totalMinutes } from "../jobs/workApi";
import {
  listInvoices, invoicesForJob, nextInvoiceNumber, createInvoiceWithLines, computeTotals, money,
  DEFAULT_HOURLY_RATE, DEFAULT_TAX_RATE
} from "./invoicesApi";
import { Alert } from "../../shared/ui/Alert";

type Props = { jobId: string; onNavigate: (path: string) => void };

type DraftLine = { description: string; quantity: number; unitPrice: number; partUsedId?: string };

export function CreateInvoiceScreen({ jobId, onNavigate }: Props) {
  const { t } = useT();
  const queryClient = useQueryClient();
  const me = useCurrentUser();
  const roles = appRolesFromUser(me.data?.data);
  const canManage = roles.includes("dispatcher") || roles.includes("manager");
  const actorName = userDisplayName(me.data?.data) || "";

  const jobQuery = useQuery({ queryFn: () => getJob(jobId), queryKey: ["jobs", jobId] });
  const hoursQuery = useQuery({ queryFn: () => listHours(jobId), queryKey: ["hours", jobId] });
  const usedQuery = useQuery({ queryFn: () => listPartsUsed(jobId), queryKey: ["parts-used", jobId] });
  const invoicesQuery = useQuery({ queryFn: listInvoices, queryKey: ["invoices"] });
  const existingQuery = useQuery({ queryFn: () => invoicesForJob(jobId), queryKey: ["invoices", "for-job", jobId] });

  const job = jobQuery.data;
  const [hourlyRate, setHourlyRate] = useState(String(DEFAULT_HOURLY_RATE));
  const [taxRate, setTaxRate] = useState(String(DEFAULT_TAX_RATE));
  const [removedParts, setRemovedParts] = useState<Set<string>>(new Set());
  const [qtyOverrides, setQtyOverrides] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  const minutes = totalMinutes(hoursQuery.data ?? []);
  const existing = existingQuery.data ?? [];
  const alreadyInvoiced = existing[0];

  const lines: DraftLine[] = useMemo(() => {
    return (usedQuery.data ?? [])
      .filter((entry) => entry.itemId && !removedParts.has(entry.itemId))
      .map((entry) => ({
        description: entry.partName ?? "Part",
        quantity: qtyOverrides[entry.itemId!] ?? Number(entry.quantity ?? 0),
        unitPrice: Number(entry.unitPrice ?? 0),
        partUsedId: entry.itemId
      }));
  }, [usedQuery.data, removedParts, qtyOverrides]);

  const rate = Number(hourlyRate) || 0;
  const tax = Number(taxRate) || 0;
  const totals = computeTotals(minutes, rate, lines, tax);

  const loading = jobQuery.isLoading || hoursQuery.isLoading || usedQuery.isLoading || existingQuery.isLoading;

  async function save() {
    if (!job?.itemId || !canManage) return;
    if (job.status !== "Done") {
      setError(t("invoice.notDone"));
      return;
    }
    if (alreadyInvoiced) {
      setError(t("invoice.alreadyInvoiced").replace("{number}", alreadyInvoiced.number ?? ""));
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      const all = invoicesQuery.data ?? [];
      const number = nextInvoiceNumber(all);
      const invoiceId = await createInvoiceWithLines({
        number,
        jobId: job.itemId,
        jobTitle: job.title ?? "",
        customerId: job.customerId ?? "",
        customerName: job.customerName ?? "",
        labourHours: Number((minutes / 60).toFixed(2)),
        hourlyRate: rate,
        subtotal: totals.subtotal,
        taxRate: tax,
        taxAmount: totals.taxAmount,
        total: totals.total,
        status: "Unpaid",
        createdByName: actorName
      }, lines.map((line, position) => ({ description: line.description, quantity: line.quantity, unitPrice: line.unitPrice, position })));
      await setJobStatus(job.itemId, "Invoiced");
      await writeTimeline({ jobId: job.itemId, kind: "invoice", text: `Invoice ${number} created.`, actorName });
      void queryClient.invalidateQueries({ queryKey: ["invoices"] });
      void queryClient.invalidateQueries({ queryKey: ["jobs"] });
      void queryClient.invalidateQueries({ queryKey: ["jobs", jobId] });
      void queryClient.invalidateQueries({ queryKey: ["timeline", jobId] });
      onNavigate(`/invoices/${invoiceId}?saved=${encodeURIComponent(number)}`);
    } catch (caught) {
      setError((caught as Error).message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ds-page">
      <button className="link-button" type="button" onClick={() => onNavigate(`/jobs/${jobId}`)}>&larr; {job?.title || t("nav.jobs")}</button>
      {error ? <Alert tone="error">{error}</Alert> : null}

      {loading ? (
        <p className="muted">{t("common.loading")}</p>
      ) : !job ? (
        <div className="empty-state"><h3>{t("job.notFound")}</h3></div>
      ) : job.status !== "Done" ? (
        <div className="empty-state"><p>{t("invoice.notDone")}</p></div>
      ) : alreadyInvoiced ? (
        <div className="empty-state"><p>{t("invoice.alreadyInvoiced").replace("{number}", alreadyInvoiced.number ?? "")}</p></div>
      ) : (
        <>
          <div className="page-header">
            <div>
              <h1>{t("invoice.createTitle")}</h1>
              <p>{job.customerName} · {job.title}</p>
            </div>
          </div>

          <div className="ff-invoice-form">
            <div className="ff-invoice-grid">
              <label className="ds-field">
                <span className="ds-label">{t("invoice.hourlyRate")}</span>
                <input className="ds-input" type="number" min={0} step="0.01" value={hourlyRate} onChange={(event) => setHourlyRate(event.target.value)} />
              </label>
              <label className="ds-field">
                <span className="ds-label">{t("invoice.taxRate")}</span>
                <input className="ds-input" type="number" min={0} step="0.01" value={taxRate} onChange={(event) => setTaxRate(event.target.value)} />
              </label>
            </div>

            <table className="ds-table">
              <thead>
                <tr><th>{t("invoice.colDescription")}</th><th>{t("invoice.colQuantity")}</th><th>{t("invoice.colUnitPrice")}</th><th>{t("invoice.colAmount")}</th><th></th></tr>
              </thead>
              <tbody>
                <tr>
                  <td>{t("invoice.labourLine")} ({minutes} min)</td>
                  <td className="ff-num">{Number((minutes / 60).toFixed(2))}</td>
                  <td className="ff-num">{money(rate)}</td>
                  <td className="ff-num">{money(totals.labour)}</td>
                  <td></td>
                </tr>
                {lines.map((line) => (
                  <tr key={line.partUsedId}>
                    <td>{line.description}</td>
                    <td>
                      <input className="ds-input ds-input-sm ff-qty-input" type="number" min={0} step="1" value={line.quantity}
                        onChange={(event) => setQtyOverrides({ ...qtyOverrides, [line.partUsedId!]: Number(event.target.value) })} />
                    </td>
                    <td className="ff-num">{money(line.unitPrice)}</td>
                    <td className="ff-num">{money(line.quantity * line.unitPrice)}</td>
                    <td><button className="link-button ff-small" type="button" onClick={() => setRemovedParts(new Set(removedParts).add(line.partUsedId!))}>{t("common.remove")}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>

            <dl className="ff-totals">
              <div><dt>{t("invoice.subtotal")}</dt><dd className="ff-num">{money(totals.subtotal)}</dd></div>
              <div><dt>{t("invoice.tax")} ({tax}%)</dt><dd className="ff-num">{money(totals.taxAmount)}</dd></div>
              <div className="ff-total-row"><dt>{t("invoice.total")}</dt><dd className="ff-num">{money(totals.total)}</dd></div>
            </dl>

            <div className="ff-form-actions">
              <button className="ds-btn ds-btn-secondary" type="button" onClick={() => onNavigate(`/jobs/${jobId}`)}>{t("common.cancel")}</button>
              <button className="ds-btn" type="button" disabled={busy} onClick={() => void save()}>{t("invoice.save")}</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
