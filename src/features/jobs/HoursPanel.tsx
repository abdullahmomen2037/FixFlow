import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { listHours, addHours, removeHours, totalMinutes, formatHours } from "./workApi";

export function HoursPanel({ jobId, who, canEdit }: { jobId: string; who: string; canEdit: boolean }) {
  const { t } = useT();
  const queryClient = useQueryClient();
  const query = useQuery({ queryFn: () => listHours(jobId), queryKey: ["hours", jobId] });
  const entries = query.data ?? [];

  const [adding, setAdding] = useState(false);
  const [minutes, setMinutes] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  async function save() {
    const value = Number(minutes);
    if (!Number.isFinite(value) || value < 1 || value > 720 || !Number.isInteger(value)) {
      setError(t("hours.invalid"));
      return;
    }
    setError(undefined);
    setBusy(true);
    try {
      await addHours({ jobId, minutes: value, note: note.trim(), loggedByName: who });
      void queryClient.invalidateQueries({ queryKey: ["hours", jobId] });
      setAdding(false);
      setMinutes("");
      setNote("");
    } catch (caught) {
      setError((caught as Error).message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  async function remove(itemId: string) {
    await removeHours(itemId);
    void queryClient.invalidateQueries({ queryKey: ["hours", jobId] });
  }

  return (
    <div className="ff-work-block">
      <div className="ff-work-head">
        <h3>{t("hours.heading")}</h3>
        <span className="ff-num ff-work-total">{formatHours(totalMinutes(entries))}</span>
        {canEdit ? <button className="ds-btn ds-btn-secondary ds-btn-sm" type="button" onClick={() => { setAdding((v) => !v); setError(undefined); }}>{t("hours.add")}</button> : null}
      </div>

      {adding ? (
        <div className="ff-inline-form">
          <label className="ds-field ff-qty">
            <span className="ds-label">{t("hours.minutes")}</span>
            <input className="ds-input ds-input-sm" type="number" min={1} max={720} value={minutes} onChange={(event) => setMinutes(event.target.value)} />
          </label>
          <label className="ds-field ff-grow">
            <span className="ds-label">{t("hours.note")}</span>
            <input className="ds-input ds-input-sm" value={note} onChange={(event) => setNote(event.target.value)} />
          </label>
          <button className="ds-btn ds-btn-sm" type="button" disabled={busy} onClick={() => void save()}>{t("common.save")}</button>
        </div>
      ) : null}
      {error ? <p className="form-error">{error}</p> : null}

      {entries.length === 0 ? (
        <p className="muted">{t("hours.empty")}</p>
      ) : (
        <ul className="ff-work-list">
          {entries.map((entry) => (
            <li key={entry.itemId}>
              <span className="ff-num">{entry.minutes}m {entry.note ? <span className="muted">· {entry.note}</span> : null}</span>
              <span className="ff-row-end">
                <span className="muted">{entry.loggedByName}</span>
                {canEdit ? <button className="link-button ff-small" type="button" onClick={() => entry.itemId && void remove(entry.itemId)}>{t("common.remove")}</button> : null}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
