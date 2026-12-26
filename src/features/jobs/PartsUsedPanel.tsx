import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { listParts, money } from "../parts/partsApi";
import type { Part } from "../parts/partsApi";
import { updatePart } from "../parts/partsApi";
import { recordStockChange } from "../parts/stockApi";
import { listPartsUsed, addPartUsed } from "./workApi";

export function PartsUsedPanel({ jobId, who, canEdit }: { jobId: string; who: string; canEdit: boolean }) {
  const { t } = useT();
  const queryClient = useQueryClient();
  const usedQuery = useQuery({ queryFn: () => listPartsUsed(jobId), queryKey: ["parts-used", jobId] });
  const partsQuery = useQuery({ queryFn: listParts, queryKey: ["parts"] });

  const [adding, setAdding] = useState(false);
  const [partId, setPartId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  const used = usedQuery.data ?? [];
  const parts = partsQuery.data ?? [];
  const chosen = parts.find((part) => part.itemId === partId);

  async function save() {
    if (!chosen?.itemId) return;
    const qty = Number(quantity);
    const stock = Number(chosen.stockCount ?? 0);
    if (!Number.isFinite(qty) || qty < 1) {
      setError(t("partsUsed.qtyInvalid"));
      return;
    }
    if (qty > stock) {
      setError(`Only ${stock} of ${chosen.name} in stock.`);
      return;
    }
    setError(undefined);
    setBusy(true);
    try {
      await addPartUsed({
        jobId, partId: chosen.itemId, partName: chosen.name ?? "", quantity: qty,
        unitPrice: Number(chosen.price ?? 0), addedByName: who
      });
      await recordStockChange({
        partId: chosen.itemId, previousCount: stock, delta: -qty,
        reason: `Used on job ${jobId}`, changedByName: who
      });
      void queryClient.invalidateQueries({ queryKey: ["parts-used", jobId] });
      void queryClient.invalidateQueries({ queryKey: ["parts"] });
      setAdding(false);
      setPartId("");
      setQuantity("1");
    } catch (caught) {
      setError((caught as Error).message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ff-work-block">
      <div className="ff-work-head">
        <h3>{t("partsUsed.heading")}</h3>
        {canEdit ? <button className="ds-btn ds-btn-secondary ds-btn-sm" type="button" onClick={() => { setAdding((v) => !v); setError(undefined); }}>{t("partsUsed.add")}</button> : null}
      </div>

      {adding ? (
        <div className="ff-inline-form">
          <label className="ds-field">
            <span className="ds-label">{t("partsUsed.part")}</span>
            <select className="ds-select ds-input-sm" value={partId} onChange={(event) => { setPartId(event.target.value); setError(undefined); }}>
              <option value="">{t("partsUsed.pickPart")}</option>
              {parts.map((part: Part) => <option key={part.itemId} value={part.itemId}>{part.name} ({Number(part.stockCount ?? 0)})</option>)}
            </select>
          </label>
          <label className="ds-field ff-qty">
            <span className="ds-label">{t("partsUsed.quantity")}</span>
            <input className="ds-input ds-input-sm" type="number" min={1} value={quantity} onChange={(event) => setQuantity(event.target.value)} />
          </label>
          <button className="ds-btn ds-btn-sm" type="button" disabled={busy || !partId} onClick={() => void save()}>{t("common.save")}</button>
        </div>
      ) : null}
      {error ? <p className="form-error">{error}</p> : null}

      {used.length === 0 ? (
        <p className="muted">{t("partsUsed.empty")}</p>
      ) : (
        <ul className="ff-work-list">
          {used.map((entry) => (
            <li key={entry.itemId}>
              <span>{entry.partName}</span>
              <span className="ff-num muted">{entry.quantity} × {money(entry.unitPrice)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
