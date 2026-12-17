import { useSyncExternalStore } from "react";
import { onlineManager, useQueryClient } from "@tanstack/react-query";

/** True while the browser has a connection. Uses React Query's own tracking, so it agrees with when requests pause. */
export function useOnlineStatus() {
  return useSyncExternalStore(
    (listener) => onlineManager.subscribe(listener),
    () => onlineManager.isOnline(),
    () => true
  );
}

/**
 * True when something on screen is waiting for the network with nothing to show yet: a query with no data
 * whose request is paused because the device is offline. Pages would otherwise sit on their skeleton.
 */
export function useWaitingForNetwork() {
  const cache = useQueryClient().getQueryCache();
  return useSyncExternalStore(
    (listener) => cache.subscribe(listener),
    () =>
      cache
        .getAll()
        .some((query) => query.getObserversCount() > 0 && query.state.data === undefined && query.state.fetchStatus === "paused"),
    () => false
  );
}
