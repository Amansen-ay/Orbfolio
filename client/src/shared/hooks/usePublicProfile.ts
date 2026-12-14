import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { getPublicProfile } from "../api/publicProfile";

export function usePublicProfile(username: string | undefined) {
  return useQuery({
    queryKey: ["public-profile", username],
    queryFn: () => getPublicProfile(username!),
    enabled: Boolean(username),
    // Missing (404) or private (403) won't change by retrying; other failures (network blips) get a couple of retries.
    retry: (failureCount, error) =>
      !(axios.isAxiosError(error) && [403, 404].includes(error.response?.status ?? 0)) && failureCount < 2,
  });
}
