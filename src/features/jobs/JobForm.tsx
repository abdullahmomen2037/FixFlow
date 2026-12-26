import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { usePeople } from "../profile/usePeople";
import { listCustomers } from "../customers/customersApi";
import {
  listEquipmentForCustomer, createJob, updateJob, DEFAULT_DURATION, JOB_PRIORITIES,
  dateInputValue, timeInputValue
} from "./jobsApi";
import type { Job, JobInput, JobPriority } from "./jobsApi";
import { FormModal } from "../../shared/forms/FormModal";

export function JobForm({
  job,
  onClose,
  onSaved
}: {
  job?: Job;
  onClose: () => void;
  onSaved: (jobId: string, message: string) => void;
}) {
  const { t } = useT();
  const editing = Boolean(job?.itemId);
  const customersQuery = useQuery({ queryFn: listCustomers, queryKey: ["customers"] });
  const people = usePeople();

  const [customerId, setCustomerId] = useState(job?.customerId ?? "");
  const [equipmentId, setEquipmentId] = useState(job?.equipmentId ?? "");
  const [title, setTitle] = useState(job?.title ?? "");
  const [priority, setPriority] = useState<JobPriority>((job?.priority as JobPriority) ?? "Normal");
  const [dueDate, setDueDate] = useState(dateInputValue(job?.dueDate));
  const [scheduledDate, setScheduledDate] = useState(dateInputValue(job?.scheduledStart));
  const [scheduledTime, setScheduledTime] = useState(timeInputValue(job?.scheduledStart) || "09:00");
  const [duration, setDuration] = useState(String(job?.durationMinutes ?? DEFAULT_DURATION));
  const [technicianId, setTechnicianId] = useState(job?.technicianId ?? "");

  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [serverError, setServerError] = useState<string | undefined>();

  const equipmentQuery = useQuery({
    enabled: Boolean(customerId),
    queryFn: () => listEquipmentForCustomer(customerId),
    queryKey: ["equipment", "for-customer", customerId]
  });

  const customers = customersQuery.data ?? [];
  const equipment = equipmentQuery.data ?? [];
  const customer = customers.find((item) => item.itemId === customerId);

  async function handleSubmit() {
    const next: Record<string, string | undefined> = {};
    if (!title.trim()) next.title = t("job.titleRequired");
    else if (title.trim().length > 120) next.title = t("job.titleTooLong");
    if (!customerId) next.customerId = t("job.customerRequired");
    if (!dueDate) next.dueDate = t("job.dueRequired");
    if (!scheduledDate) next.scheduledStart = t("job.startRequired");
    const durationNumber = Number(duration);
    if (!Number.isFinite(durationNumber) || durationNumber <= 0) next.duration = t("job.durationInvalid");
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setServerError(undefined);
    const equipmentItem = equipment.find((item) => item.itemId === equipmentId);
    const technician = people.data?.find((person) => person.id === technicianId);
    const base: JobInput = {
      title: title.trim(),
      customerId,
      customerName: customer?.name ?? job?.customerName ?? "",
      equipmentId: equipmentId || "",
      equipmentName: equipmentItem?.name ?? (equipmentId === job?.equipmentId ? job?.equipmentName ?? "" : ""),
      priority,
      dueDate,
      scheduledStart: scheduledDate ? `${scheduledDate}T${scheduledTime || "00:00"}:00` : "",
      durationMinutes: durationNumber,
      technicianId: technician?.id ?? "",
      technicianName: technician?.name ?? "",
      status: (job?.status as JobInput["status"]) ?? (technician ? "Assigned" : "New")
    };

    try {
      if (editing && job?.itemId) {
        const status = (technician ? (job.status ?? "Assigned") : "New") as JobInput["status"];
        await updateJob(job.itemId, { ...base, status });
        onSaved(job.itemId, t("job.saved"));
      } else {
        const jobId = await createJob({ ...base, status: technician ? "Assigned" : "New" });
        onSaved(jobId, t("job.saved"));
      }
    } catch (caught) {
      setServerError((caught as Error).message || t("common.error"));
    }
  }

  return (
    <FormModal
      title={editing ? t("job.edit") : t("job.add")}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel={t("common.save")}
      savingLabel={t("common.saving")}
      cancelLabel={t("common.cancel")}
      serverError={serverError}
    >
      <label className={`form-field ${errors.customerId ? "has-error" : ""}`}>
        <span>{t("job.fieldCustomer")}</span>
        <select value={customerId} onChange={(event) => { setCustomerId(event.target.value); setEquipmentId(""); }}>
          <option value="">{t("job.pickCustomer")}</option>
          {customers.map((item) => <option key={item.itemId} value={item.itemId}>{item.name}</option>)}
        </select>
        {errors.customerId ? <span className="field-error">{errors.customerId}</span> : null}
      </label>

      <label className="form-field">
        <span>{t("job.fieldEquipment")}</span>
        <select value={equipmentId} onChange={(event) => setEquipmentId(event.target.value)} disabled={!customerId}>
          <option value="">{t("job.noEquipmentOption")}</option>
          {equipment.map((item) => <option key={item.itemId} value={item.itemId}>{item.name}{item.equipType ? ` (${item.equipType})` : ""}</option>)}
        </select>
      </label>

      {customerId && !equipmentQuery.isLoading && equipment.length === 0 ? (
        <p className="form-hint is-full">{t("job.noEquipmentHint")}</p>
      ) : null}

      <label className={`form-field is-full ${errors.title ? "has-error" : ""}`}>
        <span>{t("job.fieldTitle")}</span>
        <input value={title} maxLength={120} onChange={(event) => setTitle(event.target.value)} />
        {errors.title ? <span className="field-error">{errors.title}</span> : null}
      </label>

      <label className="form-field">
        <span>{t("job.fieldPriority")}</span>
        <select value={priority} onChange={(event) => setPriority(event.target.value as JobPriority)}>
          {JOB_PRIORITIES.map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>

      <label className={`form-field ${errors.dueDate ? "has-error" : ""}`}>
        <span>{t("job.fieldDue")}</span>
        <input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
        {errors.dueDate ? <span className="field-error">{errors.dueDate}</span> : null}
      </label>

      <label className={`form-field ${errors.scheduledStart ? "has-error" : ""}`}>
        <span>{t("job.fieldStart")}</span>
        <div className="ff-inline">
          <input type="date" value={scheduledDate} onChange={(event) => setScheduledDate(event.target.value)} />
          <input type="time" value={scheduledTime} onChange={(event) => setScheduledTime(event.target.value)} />
        </div>
        {errors.scheduledStart ? <span className="field-error">{errors.scheduledStart}</span> : null}
      </label>

      <label className={`form-field ${errors.duration ? "has-error" : ""}`}>
        <span>{t("job.fieldDuration")}</span>
        <input type="number" min={1} value={duration} onChange={(event) => setDuration(event.target.value)} />
        {errors.duration ? <span className="field-error">{errors.duration}</span> : null}
      </label>

      <label className="form-field">
        <span>{t("job.fieldTechnician")}</span>
        <select value={technicianId} onChange={(event) => setTechnicianId(event.target.value)}>
          <option value="">{t("job.unassignedOption")}</option>
          {(people.data ?? []).map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
        </select>
        {people.isError ? <span className="field-error">{t("job.peopleError")}</span> : null}
      </label>
    </FormModal>
  );
}

