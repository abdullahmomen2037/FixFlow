import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../providers/AuthProvider";
import { useCurrentUser, userDisplayName } from "../../features/profile/useCurrentUser";
import { appRolesFromUser, roleLabel } from "../../lib/roles";
import { collection, readList } from "../../lib/blocks/data";
import { logout } from "../../lib/blocks/auth";
import { useT } from "../../lib/i18n/LocalizationProvider";
import type { TranslationKey } from "../../lib/i18n/dictionary";
import { appInitials, appName, appTagline } from "../../lib/theme";
import { HeaderPart } from "./HeaderPart";
import { FooterPart } from "./FooterPart";
import { SidebarPart } from "./SidebarPart";
import type { ReactNode } from "react";

/** Count of open jobs shown beside Jobs in the menu. */
function useOpenJobCount(enabled: boolean) {
  return useQuery({
    enabled,
    queryFn: async () => {
      const jobs = collection("Job", ["status"]);
      const result = readList<Record<string, unknown>>(await jobs.list({ pageNo: 1, pageSize: 500 }), "getJobs");
      return result.items.filter((job) => job.status !== "Invoiced").length;
    },
    queryKey: ["jobs", "open-count"],
    staleTime: 30_000
  });
}

const CRUMBS: { href: string; labelKey: TranslationKey }[] = [
  { href: "/dashboard", labelKey: "nav.dashboard" },
  { href: "/dispatch", labelKey: "nav.dispatch" },
  { href: "/calendar", labelKey: "nav.calendar" },
  { href: "/jobs", labelKey: "nav.jobs" },
  { href: "/customers", labelKey: "nav.customers" },
  { href: "/parts", labelKey: "nav.parts" },
  { href: "/invoices", labelKey: "nav.invoices" },
  { href: "/my-jobs", labelKey: "nav.myJobs" }
];

export function AppShell({ activePath, children, onNavigate }: { activePath: string; children: ReactNode; onNavigate: (path: string) => void }) {
  const me = useCurrentUser();
  const profile = me.data?.data;
  const roles = appRolesFromUser(profile);
  const { t } = useT();
  const openJobs = useOpenJobCount(Boolean(profile));
  const name = userDisplayName(profile) || "Signed in";
  const roleText = roles.map((slug) => roleLabel(slug)).join(", ");
  const crumbEntry = CRUMBS.find((entry) => activePath === entry.href || activePath.startsWith(`${entry.href}/`));

  function signOut() {
    void logout().finally(() => onNavigate("/"));
  }

  return (
    <div className="ff-shell">
      <SidebarPart
        activePath={activePath}
        onNavigate={onNavigate}
        name={name}
        role={roleText}
        initials={initialsOf(name)}
        jobCount={openJobs.data}
        onSignOut={signOut}
      />
      <div className="ff-main">
        <HeaderPart onNavigate={onNavigate} crumb={crumbEntry ? t(crumbEntry.labelKey) : t("app.name")} onSignOut={signOut} roles={roles} />
        <div className="ff-content">{children}</div>
      </div>
    </div>
  );
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return appInitials;
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? "" : "";
  return `${first}${last}`.toUpperCase() || appInitials;
}

/** Signed-out frame used by the sign-in and not-allowed screens: brand footer with the colour switch. */
export function SignedOutFrame({ children }: { children: ReactNode }) {
  return (
    <div className="auth-screen">
      <div className="auth-main">{children}</div>
      <FooterPart tagline={appTagline} brand={appName} initials={appInitials} />
    </div>
  );
}
