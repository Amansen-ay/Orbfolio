import { QueryClient, onlineManager } from "@tanstack/react-query";
import { isRetryable } from "@/shared/api/requestProblem";

/** Connection trouble and server errors are retried twice; a rejected request (401, 403, 404, 400) fails right away. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => isRetryable(error) && failureCount < 2,
    },
  },
});

// React Query assumes "online" until it sees an "offline" event, and only listens once a query subscribes, so a
// page opened offline (or a drop before the first query) went unnoticed and sat on its skeleton. Read the real
// state now and follow every change.
onlineManager.setEventListener((setOnline) => {
  const update = () => setOnline(navigator.onLine);
  update();
  window.addEventListener("online", update);
  window.addEventListener("offline", update);
  return () => {
    window.removeEventListener("online", update);
    window.removeEventListener("offline", update);
  };
});
