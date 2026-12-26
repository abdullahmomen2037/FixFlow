import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { listNotes, addNote } from "./workApi";

export function NotesPanel({ jobId, who, canEdit }: { jobId: string; who: string; canEdit: boolean }) {
  const { t } = useT();
  const queryClient = useQueryClient();
  const query = useQuery({ queryFn: () => listNotes(jobId), queryKey: ["notes", jobId] });
  const entries = query.data ?? [];

  const [adding, setAdding] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!text.trim()) {
      setError(t("notes.emptyError"));
      return;
    }
    if (text.trim().length > 1000) {
      setError(t("notes.tooLong"));
      return;
    }
    setError(undefined);
    setBusy(true);
    try {
      await addNote({ jobId, text: text.trim(), authorName: who });
      void queryClient.invalidateQueries({ queryKey: ["notes", jobId] });
      setAdding(false);
      setText("");
    } catch (caught) {
      setError((caught as Error).message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ff-work-block">
      <div className="ff-work-head">
        <h3>{t("notes.heading")}</h3>
        {canEdit ? <button className="ds-btn ds-btn-secondary ds-btn-sm" type="button" onClick={() => { setAdding((v) => !v); setError(undefined); }}>{t("notes.add")}</button> : null}
      </div>

      {adding ? (
        <div className="ff-inline-form">
          <label className="ds-field ff-grow">
            <span className="ds-label">{t("notes.text")}</span>
            <textarea className="ds-textarea" maxLength={1000} value={text} onChange={(event) => setText(event.target.value)} />
          </label>
          <button className="ds-btn ds-btn-sm" type="button" disabled={busy} onClick={() => void save()}>{t("common.save")}</button>
        </div>
      ) : null}
      {error ? <p className="form-error">{error}</p> : null}

      {entries.length === 0 ? (
        <p className="muted">{t("notes.empty")}</p>
      ) : (
        <ul className="ff-work-list">
          {entries.map((entry) => (
            <li key={entry.itemId}>
              <span>{entry.text}</span>
              <span className="muted ff-small">{entry.authorName}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
