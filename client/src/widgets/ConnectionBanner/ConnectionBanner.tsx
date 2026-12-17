import { useEffect, useRef, useState } from "react";
import { onlineManager } from "@tanstack/react-query";
import { CheckCircle2, WifiOff } from "lucide-react";
import { useOnlineStatus } from "@/shared/hooks/useOnlineStatus";

/** How long "Back online" stays up after the connection returns. */
const BACK_ONLINE_MS = 3000;

/**
 * A slim bar under the top bar while the device is offline: what's on screen stays, and saving waits.
 * When the connection returns it says so briefly; paused requests and saves then continue by themselves.
 */
export function ConnectionBanner() {
  const online = useOnlineStatus();
  const [backOnline, setBackOnline] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    let wasOnline = onlineManager.isOnline();
    const unsubscribe = onlineManager.subscribe((isOnline) => {
      if (isOnline && !wasOnline) {
        setBackOnline(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setBackOnline(false), BACK_ONLINE_MS);
      }
      if (!isOnline) setBackOnline(false);
      wasOnline = isOnline;
    });
    return () => {
      unsubscribe();
      window.clearTimeout(timer.current);
    };
  }, []);

  if (!online) {
    return (
      <div role="status" aria-live="polite" className="flex items-center justify-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900">
        <WifiOff size={15} className="shrink-0" aria-hidden />
        <span>
          <span className="font-medium">You're offline.</span> You can keep looking around; changes will save once you're back online.
        </span>
      </div>
    );
  }

  if (backOnline) {
    return (
      <div role="status" aria-live="polite" className="flex items-center justify-center gap-2 border-b border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
        <CheckCircle2 size={15} className="shrink-0" aria-hidden />
        <span className="font-medium">Back online.</span>
      </div>
    );
  }

  return null;
}
