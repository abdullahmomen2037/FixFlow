import { useQuery } from "@tanstack/react-query";
import { blocksClient } from "../../lib/blocks/client";
import { userDisplayName } from "../../features/profile/useCurrentUser";

export type Person = { id: string; name: string };

function firstNonEmpty(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
    if (Array.isArray(value) && value.length > 0 && typeof value[0] === "string" && value[0].trim()) return value[0];
  }
  return "";
}

/** The company's people, for a technician picker. A refused read is reported as an error, never as "no people". */
export function usePeople(enabled = true) {
  return useQuery({
    enabled,
    queryFn: async (): Promise<Person[]> => {
      const response = (await blocksClient.iam.users.list({ pageNo: 1, pageSize: 500 })) as Record<string, unknown>;
      const raw = (Array.isArray(response.data) ? response.data : Array.isArray((response.data as Record<string, unknown>)?.items) ? (response.data as Record<string, unknown>).items : []) as Record<string, unknown>[];
      return raw.map((user) => ({
        id: String(firstNonEmpty(user.itemId, user.userId, user.id, user.ItemId) ?? ""),
        name: userDisplayName(user as never) || (typeof user.email === "string" ? user.email : "Unnamed")
      })).filter((person) => person.id);
    },
    queryKey: ["iam", "people"],
    retry: false
  });
}
