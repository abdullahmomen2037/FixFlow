import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { AppShell } from "../layout/AppShell";
import { RequireAuth } from "./guards";
import { CallbackPage } from "../../features/auth/CallbackPage";
import { LoginPage } from "../../features/auth/LoginPage";
import { NotFoundPage } from "../../features/auth/NotFoundPage";
import { NotAllowedPage } from "../../features/auth/NotAllowedPage";
import { useCurrentUser, userDisplayName } from "../../features/profile/useCurrentUser";
import { useSampleSeed } from "../../features/jobs/useSampleSeed";
import { appRolesFromUser } from "../../lib/roles";
import type { AppRoleSlug } from "../../lib/roles";
import { MarketingHome } from "../../features/home/MarketingHome";
import { CustomersScreen } from "../../features/customers/CustomersScreen";
import { CustomerDetailScreen } from "../../features/customers/CustomerDetailScreen";
import { JobsScreen } from "../../features/jobs/JobsScreen";
import { JobDetailScreen } from "../../features/jobs/JobDetailScreen";
import { NewJobScreen } from "../../features/jobs/NewJobScreen";
import { DispatchScreen } from "../../features/jobs/DispatchScreen";
import { CalendarScreen } from "../../features/jobs/CalendarScreen";
import { MyJobsScreen } from "../../features/jobs/MyJobsScreen";
import { MyJobDetailScreen } from "../../features/jobs/MyJobDetailScreen";
import { InvoicesScreen } from "../../features/invoices/InvoicesScreen";
import { InvoiceDetailScreen } from "../../features/invoices/InvoiceDetailScreen";
import { CreateInvoiceScreen } from "../../features/invoices/CreateInvoiceScreen";
import { DashboardPage } from "../../features/dashboard/DashboardPage";
import { PartsScreen } from "../../features/parts/PartsScreen";

type RouteDef = { path: string; node: (onNavigate: (path: string) => void) => ReactNode; roles?: AppRoleSlug[]; bare?: boolean };

const ROUTES: RouteDef[] = [
  { path: "/", node: () => <HomeRedirect /> },
  { path: "/dashboard", node: (nav) => <DashboardPage onNavigate={nav} />, roles: ["dispatcher", "manager", "technician"], bare: true },
  { path: "/customers", node: (nav) => <CustomersScreen onNavigate={nav} />, roles: ["dispatcher", "manager", "technician"] },
  { path: "/customers/:id", node: (nav) => <CustomerDetailScreen customerId={customerIdFromPath()} onNavigate={nav} />, roles: ["dispatcher", "manager", "technician"] },
  { path: "/parts", node: () => <PartsScreen />, roles: ["dispatcher", "manager", "technician"] },
  { path: "/jobs", node: (nav) => <JobsScreen onNavigate={nav} />, roles: ["dispatcher", "manager", "technician"] },
  { path: "/dispatch", node: (nav) => <DispatchScreen onNavigate={nav} />, roles: ["dispatcher", "manager", "technician"] },
  { path: "/calendar", node: (nav) => <CalendarScreen onNavigate={nav} />, roles: ["dispatcher", "manager", "technician"] },
  { path: "/my-jobs", node: (nav) => <MyJobsScreen onNavigate={nav} />, roles: ["dispatcher", "manager", "technician"] },
  { path: "/my-jobs/:id", node: (nav) => <MyJobDetailScreen jobId={segmentAfter("/my-jobs/")} onNavigate={nav} />, roles: ["dispatcher", "manager", "technician"] },
  { path: "/invoices", node: (nav) => <InvoicesScreen onNavigate={nav} />, roles: ["dispatcher", "manager", "technician"] },
  { path: "/invoices/:id", node: (nav) => <InvoiceDetailScreen invoiceId={segmentAfter("/invoices/")} onNavigate={nav} />, roles: ["dispatcher", "manager", "technician"] },
  { path: "/jobs/:id/invoice", node: (nav) => <CreateInvoiceScreen jobId={segmentAfter("/jobs/").replace(/\/invoice$/, "")} onNavigate={nav} />, roles: ["dispatcher", "manager"] },
  { path: "/jobs/new", node: (nav) => <NewJobScreen onNavigate={nav} />, roles: ["dispatcher", "manager"] },
  { path: "/jobs/:id", node: (nav) => <JobDetailScreen jobId={jobIdFromPath()} onNavigate={nav} />, roles: ["dispatcher", "manager", "technician"] },
];

function HomeRedirect() {
  const me = useCurrentUser();
  const roles = appRolesFromUser(me.data?.data);
  const staffOnly = roles.includes("technician") && !roles.includes("dispatcher") && !roles.includes("manager");
  const target = staffOnly ? "/my-jobs" : "/dashboard";
  useEffect(() => {
    window.history.replaceState({}, "", target);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, [target]);
  return null;
}

export function AppRouter() {
  const [path, setPath] = useState(() => window.location.pathname);
  const [search, setSearch] = useState(() => window.location.search);

  useEffect(() => {
    const onPopState = () => {
      setPath(window.location.pathname);
      setSearch(window.location.search);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  function navigate(nextPath: string) {
    const [nextPathname = "/", queryString = ""] = nextPath.split("?");
    window.history.pushState({}, "", nextPath);
    setPath(nextPathname);
    setSearch(queryString ? `?${queryString}` : "");
  }

  if (path === "/login/callback") return <CallbackPage onNavigate={navigate} />;
  if (path === "/login") return <LoginPage />;
  if (path === "/" || path === "") {
    return <MarketingHome onNavigate={navigate} />;
  }

  return (
    <RequireAuth currentPath={path} onNavigate={navigate}>
      <GuardedPage path={path} search={search} navigate={navigate} />
    </RequireAuth>
  );
}

function GuardedPage({ path, search, navigate }: { path: string; search: string; navigate: (path: string) => void }) {
  const me = useCurrentUser();
  const roles = appRolesFromUser(me.data?.data);
  const canSeed = roles.includes("dispatcher") || roles.includes("manager");
  const { seeding } = useSampleSeed(canSeed, userDisplayName(me.data?.data) || "");
  void search;

  if (me.isLoading) return null;
  // Signed in but with none of this app's roles.
  if (roles.length === 0) {
    return <NotAllowedPage />;
  }

  if (seeding) {
    return (
      <AppShell activePath={path} onNavigate={navigate}>
        <p className="muted" style={{ padding: "24px" }}>Loading...</p>
      </AppShell>
    );
  }

  const route = matchRoute(path);
  if (!route) {
    return (
      <AppShell activePath={path} onNavigate={navigate}>
        <NotFoundPage onNavigate={navigate} />
      </AppShell>
    );
  }

  if (route.roles && !route.roles.some((role) => roles.includes(role))) {
    return <NotAllowedPage />;
  }

  if (route.bare) {
    return <>{route.node(navigate)}</>;
  }

  return (
    <AppShell activePath={path} onNavigate={navigate}>
      {route.node(navigate)}
    </AppShell>
  );
}

function jobIdFromPath(): string {
  return decodeURIComponent(window.location.pathname.replace(/^\/jobs\//, ""));
}

function customerIdFromPath(): string {
  return decodeURIComponent(window.location.pathname.replace(/^\/customers\//, ""));
}

function segmentAfter(prefix: string): string {
  return decodeURIComponent(window.location.pathname.replace(new RegExp(`^${prefix}`), ""));
}

function matchRoute(path: string): RouteDef | undefined {
  const exact = ROUTES.find((route) => route.path === path);
  if (exact) return exact;
  if (/^\/jobs\/[^/]+\/invoice$/.test(path)) {
    return ROUTES.find((route) => route.path === "/jobs/:id/invoice");
  }
  return ROUTES.find((route) => route.path !== "/" && path.startsWith(`${route.path}/`) && !route.path.includes(":id/invoice"));
}
