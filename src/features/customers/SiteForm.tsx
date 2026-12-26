import { useState } from "react";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { createSite, nextSiteNameError } from "./sitesApi";
import { FormModal, Field } from "../../shared/forms/FormModal";

export function SiteForm({
  customerId,
  onClose,
  onSaved
}: {
  customerId: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t } = useT();
  const [siteName, setSiteName] = useState("");
  const [address, setAddress] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [serverError, setServerError] = useState<string | undefined>();

  async function handleSubmit() {
    const nameError = nextSiteNameError(siteName);
    const next = { siteName: nameError };
    setErrors(next);
    if (nameError) return;

    setServerError(undefined);
    try {
      await createSite({ siteName: siteName.trim(), address: address.trim(), customerId });
      onSaved();
    } catch (caught) {
      setServerError((caught as Error).message || t("common.error"));
    }
  }

  return (
    <FormModal
      title={t("site.add")}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel={t("common.save")}
      savingLabel={t("common.saving")}
      cancelLabel={t("common.cancel")}
      serverError={serverError}
    >
      <Field label={t("site.fieldName")} value={siteName} onChange={setSiteName} error={errors.siteName} full />
      <Field label={t("site.fieldAddress")} value={address} onChange={setAddress} full />
    </FormModal>
  );
}
