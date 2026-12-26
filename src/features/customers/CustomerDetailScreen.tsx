import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useCurrentUser } from "../profile/useCurrentUser";
import { appRolesFromUser } from "../../lib/roles";
import { CustomerForm } from "./CustomerForm";
import { SiteForm } from "./SiteForm";
import { EquipmentForm } from "./EquipmentForm";
import { listCustomers } from "./customersApi";
import type { Customer } from "./customersApi";
import { listSites, listEquipment, listCustomerJobs } from "./sitesApi";
import type { Site, Equipment, JobSummary } from "./sitesApi";
import { Alert } from "../../shared/ui/Alert";

type Props = { customerId: string; onNavigate: (path: string) => void };

const EQUIPMENT_SLOT = "__noSite";

function statusTone(status: string | undefined): "good" | "warn" | "neutral" {
  if (status === "Done" || status === "Invoiced") return "good";
  if (status === "Waiting for parts") return "warn";
  return "neutral";
}

function formatDate(value: string | undefined): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function CustomerDetailScreen({ customerId, onNavigate }: Props) {
  const { t } = useT();
  const queryClient = useQueryClient();
  const me = useCurrentUser();
  const roles = appRolesFromUser(me.data?.data);
  const canManage = roles.includes("dispatcher") || roles.includes("manager");

  const [formOpen, setFormOpen] = useState(false);
  const [siteFormOpen, setSiteFormOpen] = useState(false);
  const [equipSiteId, setEquipSiteId] = useState<string | undefined>();
  const [banner, setBanner] = useState<string | undefined>();

  const customerQuery = useQuery({
    queryFn: async () => (await listCustomers()).find((customer) => customer.itemId === customerId) as Customer | undefined,
    queryKey: ["customers", customerId]
  });
  const sitesQuery = useQuery({ queryFn: () => listSites(customerId), queryKey: ["sites", customerId] });
  const equipmentQuery = useQuery({ queryFn: () => listEquipment(customerId), queryKey: ["equipment", customerId] });
  const jobsQuery = useQuery({ queryFn: () => listCustomerJobs(customerId), queryKey: ["customer-jobs", customerId] });

  function refresh() {
    void queryClient.invalidateQueries({ queryKey: ["sites", customerId] });
    void queryClient.invalidateQueries({ queryKey: ["equipment", customerId] });
    void queryClient.invalidateQueries({ queryKey: ["customer-jobs", customerId] });
  }
  function saved(message: string) {
    setFormOpen(false);
    setBanner(message);
    void queryClient.invalidateQueries({ queryKey: ["customers"] });
    setTimeout(() => setBanner(undefined), 4000);
  }
  function siteSaved() {
    setSiteFormOpen(false);
    refresh();
  }
  function equipmentSaved() {
    setEquipSiteId(undefined);
    refresh();
  }

  const customer = customerQuery.data;
  const sites: Site[] = sitesQuery.data ?? [];
  const equipment: Equipment[] = equipmentQuery.data ?? [];
  const jobs: JobSummary[] = jobsQuery.data ?? [];

  const loading = customerQuery.isLoading || sitesQuery.isLoading || equipmentQuery.isLoading || jobsQuery.isLoading;
  const failed = customerQuery.isError || sitesQuery.isError || equipmentQuery.isError || jobsQuery.isError;
  const unassigned = equipment.filter((item) => !item.siteId || !sites.some((site) => site.itemId === item.siteId));

  return (
    <div className="ds-page">
      <button className="link-button" type="button" onClick={() => onNavigate("/customers")}>
        &larr; {t("nav.customers")}
      </button>

      {banner ? <Alert tone="info">{banner}</Alert> : null}

      {loading ? (
        <p className="muted">{t("common.loading")}</p>
      ) : failed && !customer ? (
        <div className="error-state">
          <span>{t("customers.loadError")}</span>
          <button className="link-button" type="button" onClick={() => void customerQuery.refetch()}>{t("common.retry")}</button>
        </div>
      ) : !customer ? (
        <div className="empty-state">
          <h3>{t("customer.notFound")}</h3>
          <button className="ds-btn ds-btn-sm" type="button" onClick={() => onNavigate("/customers")}>{t("nav.customers")}</button>
        </div>
      ) : (
        <>
          <div className="page-header">
            <div>
              <h1>{customer.name}</h1>
              <p>
                {[customer.contactName, customer.phone, customer.email].filter(Boolean).join(" · ") || t("customer.noContact")}
              </p>
            </div>
            {canManage ? (
              <div className="page-actions">
                <button className="ds-btn ds-btn-secondary ds-btn-sm" type="button" onClick={() => setFormOpen(true)}>{t("customer.edit")}</button>
              </div>
            ) : null}
          </div>

          <section className="ff-detail-section">
            <div className="toolbar">
              <h2>{t("site.heading")}</h2>
              {canManage ? (
                <button className="ds-btn ds-btn-sm" type="button" onClick={() => setSiteFormOpen(true)}>{t("site.add")}</button>
              ) : null}
            </div>
            {sites.length === 0 ? (
              <div className="empty-state"><p>{t("site.empty")}</p></div>
            ) : (
              <div className="ff-site-list">
                {sites.map((site) => {
                  const siteEquipment = equipment.filter((item) => item.siteId === site.itemId);
                  return (
                    <div className="ff-site-card" key={site.itemId}>
                      <div className="ff-site-head">
                        <div>
                          <h3>{site.siteName}</h3>
                          <p className="muted">{site.address || t("site.noAddress")}</p>
                        </div>
                        {canManage ? (
                          <button className="ds-btn ds-btn-secondary ds-btn-sm" type="button" onClick={() => setEquipSiteId(site.itemId)}>{t("equipment.add")}</button>
                        ) : null}
                      </div>
                      {siteEquipment.length === 0 ? (
                        <p className="muted ff-site-empty">{t("equipment.empty")}</p>
                      ) : (
                        <table>
                          <thead>
                            <tr>
                              <th>{t("equipment.colName")}</th>
                              <th>{t("equipment.colType")}</th>
                              <th>{t("equipment.colMake")}</th>
                              <th>{t("equipment.colSerial")}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {siteEquipment.map((item) => (
                              <tr key={item.itemId}>
                                <td>{item.name}</td>
                                <td className="muted">{item.equipType || "-"}</td>
                                <td className="muted">{item.makeModel || "-"}</td>
                                <td className="ff-num">{item.serialNumber || "-"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            {unassigned.length > 0 ? (
              <div className="ff-site-card">
                <div className="ff-site-head">
                  <div>
                    <h3>{t("equipment.noSite")}</h3>
                  </div>
                  {canManage ? (
                    <button className="ds-btn ds-btn-secondary ds-btn-sm" type="button" onClick={() => setEquipSiteId(EQUIPMENT_SLOT)}>{t("equipment.add")}</button>
                  ) : null}
                </div>
                <table>
                  <thead>
                    <tr>
                      <th>{t("equipment.colName")}</th>
                      <th>{t("equipment.colType")}</th>
                      <th>{t("equipment.colMake")}</th>
                      <th>{t("equipment.colSerial")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {unassigned.map((item) => (
                      <tr key={item.itemId}>
                        <td>{item.name}</td>
                        <td className="muted">{item.equipType || "-"}</td>
                        <td className="muted">{item.makeModel || "-"}</td>
                        <td className="ff-num">{item.serialNumber || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </section>

          <section className="ff-detail-section">
            <h2>{t("customer.jobHistory")}</h2>
            {jobs.length === 0 ? (
              <div className="empty-state"><p>{t("customer.noJobs")}</p></div>
            ) : (
              <div className="table-shell">
                <table>
                  <thead>
                    <tr>
                      <th>{t("job.colTitle")}</th>
                      <th>{t("job.colEquipment")}</th>
                      <th>{t("job.colStatus")}</th>
                      <th>{t("job.colDue")}</th>
                      <th>{t("job.colTechnician")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jobs.map((job) => (
                      <tr key={job.itemId} className="is-link" onClick={() => job.itemId && onNavigate(`/jobs/${job.itemId}`)}>
                        <td>{job.title}</td>
                        <td className="muted">{job.equipmentName || "-"}</td>
                        <td><span className={`pill pill-${statusTone(job.status)}`}>{job.status || "-"}</span></td>
                        <td className="ff-num">{formatDate(job.dueDate)}</td>
                        <td className="muted">{job.technicianName || t("job.unassigned")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {formOpen && customer ? (
        <CustomerForm customer={customer} onClose={() => setFormOpen(false)} onSaved={saved} />
      ) : null}
      {siteFormOpen ? (
        <SiteForm customerId={customerId} onClose={() => setSiteFormOpen(false)} onSaved={siteSaved} />
      ) : null}
      {equipSiteId !== undefined ? (
        <EquipmentForm
          customerId={customerId}
          siteId={equipSiteId === EQUIPMENT_SLOT ? "" : equipSiteId}
          onClose={() => setEquipSiteId(undefined)}
          onSaved={equipmentSaved}
        />
      ) : null}
    </div>
  );
}
