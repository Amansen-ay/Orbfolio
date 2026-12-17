import { api } from "./axiosInstance";

export type AnalyticsRange = 7 | 30 | 90;
export type DeviceType = "mobile" | "tablet" | "desktop";

export type AnalyticsTotals = { views: number; clicks: number; visitors: number };

export type AnalyticsReport = {
  days: AnalyticsRange;
  timeZone: string;
  totals: AnalyticsTotals;
  previous: AnalyticsTotals;
  daily: { date: string; views: number; clicks: number }[];
  links: { id: string; title: string; url: string; isActive: boolean; clicks: number }[];
  devices: { device: DeviceType; views: number }[];
  sources: { source: string; views: number }[];
};

/** The signed-in user's stats for the last `days` days, bucketed by day in their time zone. */
export async function getMyAnalytics(days: AnalyticsRange): Promise<AnalyticsReport> {
  const token = localStorage.getItem("token");
  const response = await api.get("/analytics/me", {
    params: { days, tz: Intl.DateTimeFormat().resolvedOptions().timeZone },
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

/**
 * Fire-and-forget tracking. Uses fetch with keepalive so a click still gets recorded while the
 * browser leaves for the link. Sends the token when signed in, so owners don't count themselves.
 */
function send(path: string, body: Record<string, string>) {
  const token = localStorage.getItem("token");
  try {
    void fetch(`${api.defaults.baseURL}${path}`, {
      method: "POST",
      keepalive: true,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(body),
    }).catch(() => {});
  } catch {
    // Tracking must never break the page.
  }
}

export function trackView(username: string) {
  send("/analytics/view", { username, referrer: document.referrer });
}

export function trackClick(username: string, linkId: string) {
  send("/analytics/click", { username, linkId });
}
