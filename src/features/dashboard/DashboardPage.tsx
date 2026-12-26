import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useCurrentUser } from "../profile/useCurrentUser";
import { appRolesFromUser } from "../../lib/roles";
import { listJobs } from "../jobs/jobsApi";
import { listInvoices } from "../invoices/invoicesApi";
import { DashboardScreen } from "./DashboardScreen";
import type { DashboardRangeKey } from "./DashboardScreen";
import { buildDashboardModel, resolveRange, rangeLabel } from "./dashboardModel";
import type { DashboardRange } from "./dashboardModel";

type Props = { onNavigate: (path: string) => void };

export function DashboardPage({ onNavigate }: Props) {
  const me = useCurrentUser();
  const roles = appRolesFromUser(me.data?.data);
  const isManager = roles.includes("manager");
  const isDispatcher = roles.includes("dispatcher");
  const isTechnicianOnly = roles.includes("technician") && !isManager && !isDispatcher;

  const [range, setRange] = useState<DashboardRangeKey>("month");
  const [custom, setCustom] = useState<{ from: string; to: string } | undefined>();
  const [rangeKey, setRangeKey] = useState<DashboardRange>("month");

  const jobsQuery = useQuery({ enabled: isManager || isDispatcher, queryFn: listJobs, queryKey: ["jobs"] });
  const invoicesQuery = useQuery({ enabled: isManager || isDispatcher, queryFn: listInvoices, queryKey: ["invoices"] });

  const resolved = useMemo(() => resolveRange(rangeKey, new Date(), custom), [rangeKey, custom]);
  const model = useMemo(
    () => (jobsQuery.data && invoicesQuery.data ? buildDashboardModel(jobsQuery.data, invoicesQuery.data, resolved) : undefined),
    [jobsQuery.data, invoicesQuery.data, resolved]
  );

  if (me.isLoading) return null;

  if (isTechnicianOnly) {
    return <DashboardScreen situation="not-allowed" onNavigate={onNavigate} />;
  }

  if (jobsQuery.isLoading || invoicesQuery.isLoading) {
    return <DashboardScreen situation="normal" onNavigate={onNavigate} rangeText={rangeLabel(resolved)} rangeKey={range} showTechChart={isManager} />;
  }

  const situation = model?.isEmpty ? "empty" : "normal";

  function onRangeChange(next: DashboardRangeKey) {
    setRange(next);
    if (next !== "custom") setRangeKey(next);
  }

  function onApplyCustom(from: string, to: string) {
    setCustom({ from, to });
    setRangeKey("custom");
    setRange("custom");
  }

  return (
    <DashboardScreen
      situation={situation}
      data={model}
      rangeKey={range}
      rangeText={rangeLabel(resolved)}
      showTechChart={isManager}
      onRangeChange={onRangeChange}
      onApplyCustom={onApplyCustom}
      onNavigate={onNavigate}
    />
  );
}
