import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useCurrentUser } from "../profile/useCurrentUser";
import { appRolesFromUser } from "../../lib/roles";
import { listCustomers, filterCustomersByIds, matchesSearch } from "./customersApi";
import type { Customer } from "./customersApi";
import { CustomerForm } from "./CustomerForm";
import { collection, readList } from "../../lib/blocks/data";
import { Alert } from "../../shared/ui/Alert";

const PAGE_SIZE = 25;

type Props = { onNavigate: (path: string) => void };

export function CustomersScreen({ onNavigate }: Props) {
  const { t } = useT();
  const queryClient = useQueryClient();
  const me = useCurrentUser();
  const roles = appRolesFromUser(me.data?.data);
  const isTechOnly = roles.includes("technician") && !roles.includes("dispatcher") && !roles.includes("manager");
  const canManage = roles.includes("dispatcher") || roles.includes("manager");

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | undefined>();
  const [banner, setBanner] = useState<string | undefined>();

  const customersQuery = useQuery({ queryFn: listCustomers, queryKey: ["customers"] });

  const allowedCustomerIds = useQuery({
    enabled: isTechOnly && Boolean(me.data),
    queryFn: async () => {
      const jobs = collection("Job", ["customerId", "technicianId"]);
      const result = readList<Record<string, unknown>>(await jobs.list({ pageNo: 1, pageSize: 1000 }), "getJobs");
      const myId = String(me.data?.data?.itemId ?? "");
      return new Set(result.items.filter((job) => job.technicianId === myId).map((job) => String(job.customerId ?? "")));
    },
    queryKey: ["customers", "tech-ids", me.data?.data?.itemId]
  });

  const rows = useMemo(() => {
    let items = customersQuery.data ?? [];
    if (isTechOnly && allowedCustomerIds.data) items = filterCustomersByIds(items, allowedCustomerIds.data);
    const narrowed = items.filter((customer) => matchesSearch(customer, search));
    return [...narrowed].sort((a, b) => (a.name ?? "").localeCompare(b.name ?? "", undefined, { sensitivity: "base" }));
  }, [customersQuery.data, isTechOnly, allowedCustomerIds.data, search]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function openAdd() {
    setEditing(undefined);
    setFormOpen(true);
  }
  function openEdit(customer: Customer) {
    setEditing(customer);
    setFormOpen(true);
  }
  function saved(message: string) {
    setFormOpen(false);
    setBanner(message);
    void queryClient.invalidateQueries({ queryKey: ["customers"] });
    setTimeout(() => setBanner(undefined), 4000);
  }

  const loading = customersQuery.isLoading || (isTechOnly && allowedCustomerIds.isLoading);
  const failed = customersQuery.isError || (isTechOnly && allowedCustomerIds.isError);

  return (
    <div className="ds-page">
      <div className="page-header">
        <div>
          <h1>{t("customers.title")}</h1>
          <p>{isTechOnly ? t("customers.techOnly") : t("customers.subtitle")}</p>
        </div>
        {canManage ? (
          <div className="page-actions">
            <button className="ds-btn ds-btn-sm" type="button" onClick={openAdd}>
              <Plus size={16} /> {t("customers.add")}
            </button>
          </div>
        ) : null}
      </div>

      {banner ? <Alert tone="info">{banner}</Alert> : null}

      <div className="toolbar">
        <label className="search-box">
          <Search size={16} />
          <input
            aria-label={t("customers.searchPlaceholder")}
            placeholder={t("customers.searchPlaceholder")}
            value={search}
            onChange={(event) => { setSearch(event.target.value); setPage(1); }}
          />
        </label>
      </div>

      {failed ? (
        <div className="error-state">
          <span>{t("customers.loadError")}</span>
          <button className="link-button" type="button" onClick={() => void customersQuery.refetch()}>{t("common.retry")}</button>
        </div>
      ) : null}

      {loading ? (
        <p className="muted">{t("common.loading")}</p>
      ) : rows.length === 0 ? (
        <div className="empty-state">
          <h3>{t("customers.emptyTitle")}</h3>
          <p>{search.trim() ? t("customers.noResults") : t("customers.empty")}</p>
          {canManage && !search.trim() ? (
            <button className="ds-btn ds-btn-sm" type="button" onClick={openAdd}>{t("customers.add")}</button>
          ) : null}
        </div>
      ) : (
        <>
          <div className="table-shell">
            <table>
              <thead>
                <tr>
                  <th>{t("customers.colName")}</th>
                  <th>{t("customers.colContact")}</th>
                  <th>{t("customers.colPhone")}</th>
                  <th>{t("customers.colEmail")}</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((customer) => (
                  <tr
                    key={customer.itemId}
                    className={canManage ? "is-link" : ""}
                    onClick={() => {
                      if (!canManage || !customer.itemId) return;
                      onNavigate(`/customers/${customer.itemId}`);
                    }}
                  >
                    <td>{customer.name}</td>
                    <td className="muted">{customer.contactName || "-"}</td>
                    <td className="ff-num">{customer.phone || "-"}</td>
                    <td className="muted">{customer.email || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pagination">
            <span className="ff-num">
              {rows.length} {rows.length === 1 ? "customer" : "customers"}
            </span>
            <div className="pagination-controls">
              <button className="ds-btn ds-btn-secondary ds-btn-sm" type="button" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>{t("common.prev")}</button>
              <span className="ff-num">{t("common.page")} {currentPage} {t("common.of")} {totalPages}</span>
              <button className="ds-btn ds-btn-secondary ds-btn-sm" type="button" disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)}>{t("common.next")}</button>
            </div>
          </div>
        </>
      )}

      {formOpen ? <CustomerForm customer={editing} onClose={() => setFormOpen(false)} onSaved={saved} /> : null}
    </div>
  );
}
