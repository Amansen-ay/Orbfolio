import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { getPublicProfile } from "../api/publicProfile";

export function usePublicProfile(username: string | undefined) {
  return useQuery({
    queryKey: ["public-profile", username],
    queryFn: () => getPublicProfile(username!),
    enabled: Boolean(username),
    // A missing profile won't appear by retrying; other failures (network blips) get a couple of retries.
    retry: (failureCount, error) =>
      !(axios.isAxiosError(error) && error.response?.status === 404) && failureCount < 2,
  });
}
