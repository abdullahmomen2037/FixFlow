import { useState } from "react";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { createPart, updatePart } from "./partsApi";
import type { Part } from "./partsApi";
import { FormModal, Field } from "../../shared/forms/FormModal";

export function PartForm({ part, onClose, onSaved }: { part?: Part; onClose: () => void; onSaved: (message: string) => void }) {
  const { t } = useT();
  const [name, setName] = useState(part?.name ?? "");
  const [stock, setStock] = useState(String(part?.stockCount ?? "0"));
  const [reorder, setReorder] = useState(String(part?.reorderLevel ?? "0"));
  const [price, setPrice] = useState(String(part?.price ?? "0"));
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [serverError, setServerError] = useState<string | undefined>();

  function integerField(value: string): number | undefined {
    if (!/^\d+$/.test(value.trim())) return undefined;
    return Number(value.trim());
  }
  function priceField(value: string): number | undefined {
    if (!/^\d+(\.\d{1,2})?$/.test(value.trim())) return undefined;
    return Number(value.trim());
  }

  async function handleSubmit() {
    const next: Record<string, string | undefined> = {};
    if (!name.trim()) next.name = t("parts.nameRequired");
    const stockValue = integerField(stock);
    const reorderValue = integerField(reorder);
    const priceValue = priceField(price);
    if (stockValue === undefined) next.stock = t("parts.countInvalid");
    if (reorderValue === undefined) next.reorder = t("parts.countInvalid");
    if (priceValue === undefined) next.price = t("parts.priceInvalid");
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const payload: Part = {
      name: name.trim(),
      stockCount: stockValue,
      reorderLevel: reorderValue,
      price: priceValue
    };
    try {
      if (part?.itemId) await updatePart(part.itemId, payload);
      else await createPart(payload);
      onSaved(t("parts.partSaved"));
    } catch (caught) {
      setServerError((caught as Error).message || t("common.error"));
    }
  }

  return (
    <FormModal
      title={part ? "Edit part" : t("parts.add")}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel={t("common.save")}
      savingLabel={t("common.saving")}
      cancelLabel={t("common.cancel")}
      serverError={serverError}
    >
      <Field label={t("parts.fieldName")} value={name} onChange={setName} error={errors.name} required full />
      <Field label={t("parts.fieldStock")} value={stock} onChange={setStock} error={errors.stock} type="number" />
      <Field label={t("parts.fieldReorder")} value={reorder} onChange={setReorder} error={errors.reorder} type="number" />
      <Field label={t("parts.fieldPrice")} value={price} onChange={setPrice} error={errors.price} type="number" />
    </FormModal>
  );
}
