import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Modal } from "../ui/Modal";

export type FieldError = Record<string, string | undefined>;

/** A form in a modal: fields, a Save and a Cancel, showing inline field errors and a server error line. */
export function FormModal({
  title,
  onClose,
  onSubmit,
  submitLabel,
  savingLabel,
  children,
  serverError,
  cancelLabel
}: {
  title: string;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  submitLabel: string;
  savingLabel: string;
  children: ReactNode;
  serverError?: string;
  cancelLabel: string;
}) {
  const [saving, setSaving] = useState(false);
  return (
    <Modal onClose={onClose} title={title}>
      <form
        className="modal-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (saving) return;
          setSaving(true);
          onSubmit(event);
          setTimeout(() => setSaving(false), 1200);
        }}
      >
        <div className="form-grid">{children}</div>
        {serverError ? <p className="form-error">{serverError}</p> : null}
        <div className="modal-actions">
          <button type="button" className="ds-btn ds-btn-secondary ds-btn-sm" onClick={onClose}>{cancelLabel}</button>
          <button type="submit" className="ds-btn ds-btn-sm" disabled={saving}>{saving ? savingLabel : submitLabel}</button>
        </div>
      </form>
    </Modal>
  );
}

export function Field({
  label,
  value,
  onChange,
  error,
  placeholder,
  type = "text",
  full,
  required
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  type?: string;
  full?: boolean;
  required?: boolean;
}) {
  return (
    <label className={`form-field ${error ? "has-error" : ""} ${full ? "is-full" : ""}`.trim()}>
      <span>{label}</span>
      <input type={type} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} required={required} />
      {error ? <span className="field-error">{error}</span> : null}
    </label>
  );
}

export function TextAreaField({ label, value, onChange, error, full }: { label: string; value: string; onChange: (v: string) => void; error?: string; full?: boolean }) {
  return (
    <label className={`form-field ${error ? "has-error" : ""} ${full ? "is-full" : ""}`.trim()}>
      <span>{label}</span>
      <textarea value={value} onChange={(event) => onChange(event.target.value)} />
      {error ? <span className="field-error">{error}</span> : null}
    </label>
  );
}
