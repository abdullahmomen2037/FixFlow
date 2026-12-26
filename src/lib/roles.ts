import type { BlocksUser } from "@seliseblocks/client";

export type AppRoleSlug = "dispatcher" | "technician" | "manager";

export type AppRole = {
  slug: AppRoleSlug;
  label: string;
};

export const APP_ROLES: AppRole[] = [
  { slug: "dispatcher", label: "Dispatcher" },
  { slug: "technician", label: "Technician" },
  { slug: "manager", label: "Manager" }
];

const ROLE_LABELS: Record<string, string> = {
  dispatcher: "Dispatcher",
  manager: "Manager",
  technician: "Technician"
};

export function normalizeAppRole(value: unknown): AppRoleSlug | undefined {
  if (typeof value !== "string") return undefined;
  const slug = value.trim().toLowerCase();
  return slug === "dispatcher" || slug === "manager" || slug === "technician" ? slug : undefined;
}

export function roleLabel(slug: string): string {
  return ROLE_LABELS[slug.toLowerCase()] ?? slug;
}

/** Roles for a user come back grouped by organization ({"<orgId>": ["manager"]}) when the project has
 *  companies, or as a plain list otherwise. Flatten whichever shape arrives into app-role slugs. */
export function appRolesFromUser(user: BlocksUser | undefined): AppRoleSlug[] {
  if (!user) return [];
  const raw = (user as Record<string, unknown>).roles;
  const values: unknown[] = [];
  if (Array.isArray(raw)) {
    values.push(...raw);
  } else if (raw && typeof raw === "object") {
    for (const group of Object.values(raw as Record<string, unknown>)) {
      if (Array.isArray(group)) values.push(...group);
    }
  }
  const roles = new Set<AppRoleSlug>();
  for (const value of values) {
    const slug = normalizeAppRole(typeof value === "object" && value ? (value as Record<string, unknown>).slug ?? (value as Record<string, unknown>).role : value);
    if (slug) roles.add(slug);
  }
  return [...roles];
}

export function hasAppRole(user: BlocksUser | undefined): boolean {
  return appRolesFromUser(user).length > 0;
}
