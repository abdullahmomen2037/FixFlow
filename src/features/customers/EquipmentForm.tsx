import { useState } from "react";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { createEquipment, EQUIPMENT_TYPES } from "./sitesApi";
import { FormModal } from "../../shared/forms/FormModal";

export function EquipmentForm({
  customerId,
  siteId,
  onClose,
  onSaved
}: {
  customerId: string;
  siteId: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t } = useT();
  const [name, setName] = useState("");
  const [equipType, setEquipType] = useState<string>("Air conditioner");
  const [makeModel, setMakeModel] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [serverError, setServerError] = useState<string | undefined>();

  async function handleSubmit() {
    const nameError = name.trim() ? undefined : t("equipment.nameRequired");
    setErrors({ name: nameError });
    if (nameError) return;

    setServerError(undefined);
    try {
      await createEquipment({
        name: name.trim(),
        equipType,
        makeModel: makeModel.trim(),
        serialNumber: serialNumber.trim(),
        siteId,
        customerId
      });
      onSaved();
    } catch (caught) {
      setServerError((caught as Error).message || t("common.error"));
    }
  }

  return (
    <FormModal
      title={t("equipment.add")}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel={t("common.save")}
      savingLabel={t("common.saving")}
      cancelLabel={t("common.cancel")}
      serverError={serverError}
    >
      <label className={`form-field ${errors.name ? "has-error" : ""}`}>
        <span>{t("equipment.fieldName")}</span>
        <input value={name} onChange={(event) => setName(event.target.value)} />
        {errors.name ? <span className="field-error">{errors.name}</span> : null}
      </label>
      <label className="form-field">
        <span>{t("equipment.fieldType")}</span>
        <select value={equipType} onChange={(event) => setEquipType(event.target.value)}>
          {EQUIPMENT_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
        </select>
      </label>
      <label className="form-field">
        <span>{t("equipment.fieldMake")}</span>
        <input value={makeModel} onChange={(event) => setMakeModel(event.target.value)} />
      </label>
      <label className="form-field">
        <span>{t("equipment.fieldSerial")}</span>
        <input value={serialNumber} onChange={(event) => setSerialNumber(event.target.value)} />
      </label>
    </FormModal>
  );
}
