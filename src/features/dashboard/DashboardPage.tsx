import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useCurrentUser, userDisplayName, userInitials } from "../profile/useCurrentUser";
import { appRolesFromUser, roleLabel } from "../../lib/roles";
import type { AppRoleSlug } from "../../lib/roles";
import { listJobs } from "../jobs/jobsApi";
import { listInvoices } from "../invoices/invoicesApi";
import { logout } from "../../lib/blocks/auth";
import { DashboardScreen } from "./DashboardScreen";
import type { DashboardRangeKey, DashboardShell } from "./DashboardScreen";
import { buildDashboardModel, resolveRange, rangeLabel } from "./dashboardModel";
import type { DashboardRange } from "./dashboardModel";

type Props = { onNavigate: (path: string) => void };

export function DashboardPage({ onNavigate }: Props) {
  const me = useCurrentUser();
  const roles = appRolesFromUser(me.data?.data);
  const isManager = roles.includes("manager");
  const isDispatcher = roles.includes("dispatcher");
  const isTechnicianOnly = roles.includes("technician") && !isManager && !isDispatcher;
  const visibleRoles = roles.filter((role): role is AppRoleSlug => role !== "technician" || isManager || isDispatcher);

  const [range, setRange] = useState<DashboardRangeKey>("month");
  const [custom, setCustom] = useState<{ from: string; to: string } | undefined>();
  const [rangeKey, setRangeKey] = useState<DashboardRange>("month");

  const jobsQuery = useQuery({ enabled: isManager || isDispatcher, queryFn: listJobs, queryKey: ["jobs"] });
  const invoicesQuery = useQuery({ enabled: isManager || isDispatcher, queryFn: listInvoices, queryKey: ["invoices"] });

  const name = userDisplayName(me.data?.data);
  const shell: DashboardShell = {
    roles: visibleRoles,
    name,
    initials: userInitials(me.data?.data),
    roleLabel: roles.map((slug) => roleLabel(slug)).join(", "),
    jobCount: jobsQuery.data ? jobsQuery.data.filter((job) => job.status !== "Done" && job.status !== "Invoiced").length : undefined,
    onSignOut: () => { void logout().finally(() => onNavigate("/")); }
  };

  const resolved = useMemo(() => resolveRange(rangeKey, new Date(), custom), [rangeKey, custom]);
  const model = useMemo(
    () => (jobsQuery.data && invoicesQuery.data ? buildDashboardModel(jobsQuery.data, invoicesQuery.data, resolved) : undefined),
    [jobsQuery.data, invoicesQuery.data, resolved]
  );

  if (me.isLoading) return null;

  function retry() {
    void jobsQuery.refetch();
    void invoicesQuery.refetch();
  }

  if (isTechnicianOnly) {
    return <DashboardScreen situation="not-allowed" shell={shell} onNavigate={onNavigate} />;
  }

  if (jobsQuery.isError || invoicesQuery.isError) {
    return <DashboardScreen situation="error" shell={shell} onRetry={retry} onNavigate={onNavigate} />;
  }

  if (jobsQuery.isLoading || invoicesQuery.isLoading || !model) {
    return <DashboardScreen situation="normal" shell={shell} onNavigate={onNavigate} rangeText={rangeLabel(resolved)} rangeKey={range} showTechChart={isManager} />;
  }

  const situation = model.isEmpty ? "empty" : "normal";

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
      shell={shell}
      onRangeChange={onRangeChange}
      onApplyCustom={onApplyCustom}
      onNavigate={onNavigate}
    />
  );
}
