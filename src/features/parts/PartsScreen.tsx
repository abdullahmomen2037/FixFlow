import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useCurrentUser, userDisplayName } from "../profile/useCurrentUser";
import { appRolesFromUser } from "../../lib/roles";
import { listParts, isLowStock, countLowStock, lowStockSentence, matchesPart, money } from "./partsApi";
import type { Part } from "./partsApi";
import { PartForm } from "./PartForm";
import { AdjustStockForm } from "./AdjustStockForm";
import { Alert } from "../../shared/ui/Alert";

export function PartsScreen() {
  const { t } = useT();
  const queryClient = useQueryClient();
  const me = useCurrentUser();
  const roles = appRolesFromUser(me.data?.data);
  const canManage = roles.includes("dispatcher") || roles.includes("manager");
  const actorName = userDisplayName(me.data?.data) || "Signed in";

  const [search, setSearch] = useState("");
  const [lowOnly, setLowOnly] = useState(false);
  const [partFormOpen, setPartFormOpen] = useState(false);
  const [editing, setEditing] = useState<Part | undefined>();
  const [adjusting, setAdjusting] = useState<Part | undefined>();
  const [banner, setBanner] = useState<string | undefined>();

  const partsQuery = useQuery({ queryFn: listParts, queryKey: ["parts"] });
  const items = partsQuery.data ?? [];
  const lowCount = countLowStock(items);

  const rows = useMemo(() => {
    return items
      .filter((part) => matchesPart(part, search))
      .filter((part) => (lowOnly ? isLowStock(part) : true))
      .sort((a, b) => (a.name ?? "").localeCompare(b.name ?? "", undefined, { sensitivity: "base" }));
  }, [items, search, lowOnly]);

  function refresh() {
    void queryClient.invalidateQueries({ queryKey: ["parts"] });
  }
  function showBanner(message: string) {
    setBanner(message);
    refresh();
    setTimeout(() => setBanner(undefined), 4000);
  }

  return (
    <div className="ds-page">
      <div className="page-header">
        <div>
          <h1>{t("parts.title")}</h1>
          <p>{t("parts.subtitle")}</p>
        </div>
        {canManage ? (
          <div className="page-actions">
            <button className="ds-btn ds-btn-sm" type="button" onClick={() => { setEditing(undefined); setPartFormOpen(true); }}>
              <Plus size={16} /> {t("parts.add")}
            </button>
          </div>
        ) : null}
      </div>

      {banner ? <Alert tone="info">{banner}</Alert> : null}

      <div className="toolbar">
        <label className="search-box">
          <Search size={16} />
          <input
            aria-label={t("parts.searchPlaceholder")}
            placeholder={t("parts.searchPlaceholder")}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <label className="tally-check">
          <input type="checkbox" checked={lowOnly} onChange={(event) => setLowOnly(event.target.checked)} />
          {t("parts.lowStockOnly")}
        </label>
      </div>

      {lowCount > 0 ? <p className="muted" style={{ marginBottom: 12 }}>{lowStockSentence(lowCount)}</p> : null}

      {partsQuery.isError ? (
        <div className="error-state">
          <span>{t("parts.loadError")}</span>
          <button className="link-button" type="button" onClick={() => void partsQuery.refetch()}>{t("common.retry")}</button>
        </div>
      ) : null}

      {partsQuery.isLoading ? (
        <p className="muted">{t("common.loading")}</p>
      ) : rows.length === 0 ? (
        <div className="empty-state">
          <h3>{t("parts.emptyTitle")}</h3>
          <p>{search.trim() || lowOnly ? t("parts.noResults") : t("parts.empty")}</p>
        </div>
      ) : (
        <div className="table-shell">
          <table>
            <thead>
              <tr>
                <th>{t("parts.colName")}</th>
                <th className="is-num">{t("parts.colStock")}</th>
                <th className="is-num">{t("parts.colReorder")}</th>
                <th className="is-num">{t("parts.colPrice")}</th>
                {canManage ? <th /> : null}
              </tr>
            </thead>
            <tbody>
              {rows.map((part) => {
                const low = isLowStock(part);
                return (
                  <tr key={part.itemId}>
                    <td>
                      {part.name}
                      {low ? <span className="badge badge-warning" style={{ marginLeft: 8 }}>{t("parts.lowStockFlag")}</span> : null}
                    </td>
                    <td className="is-num">{part.stockCount ?? 0}</td>
                    <td className="is-num">{part.reorderLevel ?? 0}</td>
                    <td className="is-num">{money(part.price)}</td>
                    {canManage ? (
                      <td>
                        <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                          <button className="ds-btn ds-btn-ghost ds-btn-sm" type="button" onClick={() => { setEditing(part); setPartFormOpen(true); }}>Edit</button>
                          <button className="ds-btn ds-btn-secondary ds-btn-sm" type="button" onClick={() => setAdjusting(part)}>{t("parts.adjust")}</button>
                        </div>
                      </td>
                    ) : null}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {partFormOpen ? (
        <PartForm part={editing} onClose={() => setPartFormOpen(false)} onSaved={(message) => { setPartFormOpen(false); showBanner(message); }} />
      ) : null}
      {adjusting ? (
        <AdjustStockForm part={adjusting} changedByName={actorName} onClose={() => setAdjusting(undefined)} onSaved={(message) => { setAdjusting(undefined); showBanner(message); }} />
      ) : null}
    </div>
  );
}
