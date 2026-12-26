import { useState } from "react";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { recordStockChange } from "./stockApi";
import type { Part } from "./partsApi";
import { FormModal, Field } from "../../shared/forms/FormModal";

export function AdjustStockForm({ part, changedByName, onClose, onSaved }: { part: Part; changedByName: string; onClose: () => void; onSaved: (message: string) => void }) {
  const { t } = useT();
  const [newCount, setNewCount] = useState(String(part.stockCount ?? 0));
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [serverError, setServerError] = useState<string | undefined>();

  async function handleSubmit() {
    if (!/^\d+$/.test(newCount.trim())) {
      setError(t("parts.countInvalid"));
      return;
    }
    setError(undefined);
    const target = Number(newCount.trim());
    const delta = target - Number(part.stockCount ?? 0);
    try {
      if (delta !== 0 && part.itemId) {
        await recordStockChange({
          partId: part.itemId,
          previousCount: Number(part.stockCount ?? 0),
          delta,
          reason: reason.trim() || "Stock adjusted",
          changedByName
        });
      }
      onSaved(t("parts.saved"));
    } catch (caught) {
      setServerError((caught as Error).message || t("common.error"));
    }
  }

  return (
    <FormModal
      title={`${t("parts.adjust")}: ${part.name ?? ""}`}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel={t("common.save")}
      savingLabel={t("common.saving")}
      cancelLabel={t("common.cancel")}
      serverError={serverError}
    >
      <Field label={t("parts.fieldNewCount")} value={newCount} onChange={setNewCount} error={error} type="number" />
      <Field label={t("parts.fieldReason")} value={reason} onChange={setReason} />
    </FormModal>
  );
}
