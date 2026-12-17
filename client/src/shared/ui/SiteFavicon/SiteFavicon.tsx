import { useState } from "react";
import { Globe } from "lucide-react";
import { api } from "@/shared/api/axiosInstance";

function hostOf(url: string): string | null {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.hostname : null;
  } catch {
    return null;
  }
}

/**
 * A link's site icon, fetched (and cached) by our API, so visitors' browsers never contact the linked site.
 * A globe when the site has none or it can't load.
 */
export function SiteFavicon({ url, size = 16 }: { url: string; size?: number }) {
  const host = hostOf(url);
  // Remember which host failed, so a different link in the same spot gets its own try.
  const [failedHost, setFailedHost] = useState<string | null>(null);
  if (!host || failedHost === host) return <Globe size={size} aria-hidden />;
  return (
    <img
      src={`${api.defaults.baseURL}/media/favicon?url=${encodeURIComponent(host)}`}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      onError={() => setFailedHost(host)}
      className="shrink-0 rounded-[4px] object-contain"
      style={{ width: size, height: size }}
    />
  );
}
