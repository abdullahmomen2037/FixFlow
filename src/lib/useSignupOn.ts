import { useQuery } from "@tanstack/react-query";
import { blocksClient } from "./blocks/client";

/** The project's sign-up switch, read at runtime so the sign-in label follows it without a rebuild. */
export function useSignupOn(): boolean {
  const query = useQuery({
    queryFn: () => blocksClient.iam.signupSettings.get(),
    queryKey: ["iam", "signup-settings"],
    staleTime: 5 * 60_000
  });
  const data = query.data as Record<string, unknown> | undefined;
  if (!data) return false;
  return Boolean(data.isSignUpEnable ?? data.isEmailPasswordSignUpEnabled ?? data.isSSoSignUpEnabled);
}
