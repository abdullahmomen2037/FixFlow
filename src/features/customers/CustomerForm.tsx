import { useState } from "react";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { createCustomer, updateCustomer, isValidEmail } from "./customersApi";
import type { Customer } from "./customersApi";
import { FormModal, Field, TextAreaField } from "../../shared/forms/FormModal";

export function CustomerForm({ customer, onClose, onSaved }: { customer?: Customer; onClose: () => void; onSaved: (message: string) => void }) {
  const { t } = useT();
  const [name, setName] = useState(customer?.name ?? "");
  const [contactName, setContactName] = useState(customer?.contactName ?? "");
  const [phone, setPhone] = useState(customer?.phone ?? "");
  const [email, setEmail] = useState(customer?.email ?? "");
  const [notes, setNotes] = useState(customer?.notes ?? "");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [serverError, setServerError] = useState<string | undefined>();

  async function handleSubmit() {
    const next: Record<string, string | undefined> = {};
    if (!name.trim()) next.name = t("customers.nameRequired");
    if (name.trim().length > 120) next.name = "Use 120 characters or fewer.";
    if (email.trim() && !isValidEmail(email)) next.email = t("customers.emailInvalid");
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setServerError(undefined);
    const payload: Customer = {
      name: name.trim(),
      contactName: contactName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      notes: notes.trim()
    };
    try {
      if (customer?.itemId) await updateCustomer(customer.itemId, payload);
      else await createCustomer(payload);
      onSaved(t("customers.saved"));
    } catch (caught) {
      setServerError((caught as Error).message || t("common.error"));
    }
  }

  return (
    <FormModal
      title={customer ? t("customers.edit") : t("customers.add")}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel={t("common.save")}
      savingLabel={t("common.saving")}
      cancelLabel={t("common.cancel")}
      serverError={serverError}
    >
      <Field label={t("customers.fieldName")} value={name} onChange={setName} error={errors.name} required full />
      <Field label={t("customers.fieldContact")} value={contactName} onChange={setContactName} />
      <Field label={t("customers.fieldPhone")} value={phone} onChange={setPhone} type="tel" />
      <Field label={t("customers.fieldEmail")} value={email} onChange={setEmail} error={errors.email} type="email" />
      <TextAreaField label={t("customers.fieldNotes")} value={notes} onChange={setNotes} full />
    </FormModal>
  );
}
