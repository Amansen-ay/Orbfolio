import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  Check,
  Copy,
  Eye,
  Lock,
  Monitor,
  MousePointerClick,
  Percent,
  Smartphone,
  Tablet,
  Users,
} from "lucide-react";
import { getMyAnalytics, type AnalyticsRange, type DeviceType } from "@/shared/api/analytics";
import { useCurrentUser } from "@/shared/hooks/useCurrentUser";
import { publicProfileUrl } from "@/shared/config/site";
import { LoadError } from "@/shared/ui/LoadError";
import { StatTile } from "./ui/StatTile";
import { TrendChart } from "./ui/TrendChart";
import { BarList } from "./ui/BarList";
import { TopLinksTable } from "./ui/TopLinksTable";
import { AnalyticsSkeleton } from "./ui/AnalyticsSkeleton";

const RANGES: { days: AnalyticsRange; label: string }[] = [
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
];

type Metric = "views" | "clicks";

const DEVICE_META: Record<DeviceType, { label: string; icon: typeof Monitor }> = {
  mobile: { label: "Mobile", icon: Smartphone },
  tablet: { label: "Tablet", icon: Tablet },
  desktop: { label: "Desktop", icon: Monitor },
};

function formatRate(clicks: number, views: number) {
  return views > 0 ? `${((clicks / views) * 100).toFixed(1)}%` : "—";
}

function Card({ title, subtitle, action, children }: { title: string; subtitle?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-zinc-900">{title}</h2>
          {subtitle && <p className="mt-0.5 text-sm text-zinc-500">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-1">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={`h-8 rounded-lg px-3 text-sm font-semibold transition ${
              selected ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-800"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function ShareNotice({ username, isPublic }: { username?: string; isPublic: boolean }) {
  const [copied, setCopied] = useState(false);
  const url = username ? publicProfileUrl(username) : undefined;

  async function copy() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked; the link is visible on the dashboard.
    }
  }

  if (!isPublic) {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-600">
        <Lock size={18} className="shrink-0 text-zinc-500" aria-hidden />
        <p className="min-w-0 flex-1">Your page is private, so visits aren't counted. Make it public from the dashboard to start collecting stats.</p>
        <Link to="/dashboard" className="font-semibold text-orange-600 hover:underline">
          Go to dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-orange-100 bg-orange-50/60 p-4 text-sm text-zinc-700">
      <Eye size={18} className="shrink-0 text-orange-500" aria-hidden />
      <p className="min-w-0 flex-1">No visits in this period yet. Share your page link to start seeing views and clicks. Your own visits aren't counted.</p>
      {url && (
        <button
          type="button"
          onClick={copy}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-orange-200 bg-white px-3 font-semibold text-orange-600 transition hover:bg-orange-50"
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? "Copied" : "Copy page link"}
        </button>
      )}
    </div>
  );
}

export function AnalyticsContent() {
  const [days, setDays] = useState<AnalyticsRange>(30);
  const [metric, setMetric] = useState<Metric>("views");
  const [showTable, setShowTable] = useState(false);
  const { data: user } = useCurrentUser();

  const { data, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["analytics", days],
    queryFn: () => getMyAnalytics(days),
    placeholderData: (previous) => previous,
  });

  const isPublic = user?.isPublic !== false;

  return (
    <main className="flex w-full flex-col gap-5 p-5">
      <div className="fade-up-in flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Analytics</h1>
          <p className="mt-0.5 text-sm text-zinc-500">
            Visits to your public page and clicks on your links. Days follow your time zone.
          </p>
        </div>
        <Segmented
          label="Time range"
          options={RANGES.map((range) => ({ value: range.days, label: range.label }))}
          value={days}
          onChange={setDays}
        />
      </div>

      {isPending ? (
        <AnalyticsSkeleton />
      ) : isError || !data ? (
        <LoadError subject="your analytics" error={error} onRetry={() => refetch()} retrying={isFetching} />
      ) : (
        <div className={`stagger-in flex flex-col gap-5 transition-opacity ${isFetching ? "opacity-60" : ""}`}>
          {(!isPublic || (data.totals.views === 0 && data.totals.clicks === 0)) && (
            <ShareNotice username={user?.username} isPublic={isPublic} />
          )}

          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <StatTile icon={Eye} label="Page views" value={data.totals.views.toLocaleString()} current={data.totals.views} previous={data.previous.views} />
            <StatTile icon={Users} label="Unique visitors" value={data.totals.visitors.toLocaleString()} current={data.totals.visitors} previous={data.previous.visitors} />
            <StatTile icon={MousePointerClick} label="Link clicks" value={data.totals.clicks.toLocaleString()} current={data.totals.clicks} previous={data.previous.clicks} />
            <StatTile icon={Percent} label="Click rate" value={formatRate(data.totals.clicks, data.totals.views)} hint="Clicks per page view" />
          </div>

          <Card
            title={metric === "views" ? "Page views over time" : "Link clicks over time"}
            subtitle={`Last ${days} days`}
            action={
              <div className="flex flex-wrap items-center gap-2">
                <Segmented
                  label="Metric"
                  options={[
                    { value: "views" as Metric, label: "Views" },
                    { value: "clicks" as Metric, label: "Clicks" },
                  ]}
                  value={metric}
                  onChange={setMetric}
                />
                <button
                  type="button"
                  aria-pressed={showTable}
                  onClick={() => setShowTable((value) => !value)}
                  className="h-10 rounded-xl border border-zinc-200 px-3 text-sm font-semibold text-zinc-600 transition hover:border-orange-200 hover:bg-orange-50"
                >
                  {showTable ? "Show chart" : "Show table"}
                </button>
              </div>
            }
          >
            {showTable ? (
              <div className="max-h-[260px] overflow-y-auto">
                <table className="w-full text-left text-sm">
                  <thead className="sticky top-0 bg-white">
                    <tr className="border-b border-zinc-100 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      <th scope="col" className="py-2 font-semibold">Day</th>
                      <th scope="col" className="py-2 text-right font-semibold">Views</th>
                      <th scope="col" className="py-2 text-right font-semibold">Clicks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...data.daily].reverse().map((day) => (
                      <tr key={day.date} className="border-b border-zinc-50 last:border-0">
                        <td className="py-2 text-zinc-700">
                          {new Date(`${day.date}T00:00:00`).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
                        </td>
                        <td className="py-2 text-right tabular-nums text-zinc-900">{day.views.toLocaleString()}</td>
                        <td className="py-2 text-right tabular-nums text-zinc-900">{day.clicks.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <TrendChart points={data.daily.map((day) => ({ date: day.date, value: day[metric] }))} unit={metric} />
            )}
          </Card>

          <Card title="Top links" subtitle="Clicks on each link in this period, most clicked first">
            <TopLinksTable links={data.links} views={data.totals.views} />
          </Card>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card title="Devices" subtitle="Page views by device">
              <BarList
                unit="views"
                empty="No visits yet."
                items={data.devices.map((row) => {
                  const meta = DEVICE_META[row.device];
                  const Icon = meta.icon;
                  return {
                    key: row.device,
                    value: row.views,
                    label: (
                      <span className="inline-flex items-center gap-2">
                        <Icon size={15} className="text-zinc-400" aria-hidden />
                        {meta.label}
                      </span>
                    ),
                  };
                })}
              />
            </Card>
            <Card title="Traffic sources" subtitle="Where visitors came from">
              <BarList
                unit="views"
                empty="No visits yet."
                items={data.sources.map((row) => ({
                  key: row.source,
                  value: row.views,
                  label: row.source === "direct" ? "Direct or unknown" : row.source,
                }))}
              />
            </Card>
          </div>
        </div>
      )}
    </main>
  );
}
