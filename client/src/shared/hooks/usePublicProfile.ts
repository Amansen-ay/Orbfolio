import { useQuery } from "@tanstack/react-query";
import { isRetryable } from "../api/requestProblem";
import { getPublicProfile } from "../api/publicProfile";

export function usePublicProfile(username: string | undefined) {
  return useQuery({
    queryKey: ["public-profile", username],
    queryFn: () => getPublicProfile(username!),
    enabled: Boolean(username),
    // Missing (404) or private (403) won't change by retrying; connection and server errors get a couple of retries.
    retry: (failureCount, error) => isRetryable(error) && failureCount < 2,
  });
}
