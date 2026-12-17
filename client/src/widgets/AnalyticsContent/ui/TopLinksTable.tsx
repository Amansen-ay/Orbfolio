import { EyeOff } from "lucide-react";
import type { AnalyticsReport } from "@/shared/api/analytics";

function host(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

type TopLinksTableProps = {
  links: AnalyticsReport["links"];
  /** Page views in the period, for each link's click rate. */
  views: number;
};

export function TopLinksTable({ links, views }: TopLinksTableProps) {
  if (links.length === 0) {
    return <p className="py-8 text-center text-sm text-zinc-400">You haven't added any links yet.</p>;
  }

  const max = Math.max(1, ...links.map((link) => link.clicks));

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-left text-sm">
        <thead>
          <tr className="border-b border-zinc-100 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <th scope="col" className="w-10 py-2.5 pr-2 font-semibold">#</th>
            <th scope="col" className="py-2.5 pr-4 font-semibold">Link</th>
            <th scope="col" className="w-[30%] py-2.5 pr-4 font-semibold">
              <span className="sr-only">Share</span>
            </th>
            <th scope="col" className="w-20 py-2.5 pr-4 text-right font-semibold">Clicks</th>
            <th scope="col" className="w-20 py-2.5 text-right font-semibold">CTR</th>
          </tr>
        </thead>
        <tbody>
          {links.map((link, index) => (
            <tr key={link.id} className="border-b border-zinc-100 last:border-0">
              <td className="py-3 pr-2 tabular-nums text-zinc-400">{index + 1}</td>
              <td className="max-w-0 py-3 pr-4">
                <div className="flex items-center gap-2">
                  <span className="truncate font-medium text-zinc-900">{link.title}</span>
                  {!link.isActive && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-500">
                      <EyeOff size={11} aria-hidden />
                      Hidden
                    </span>
                  )}
                </div>
                <p className="truncate text-xs text-zinc-400">{host(link.url)}</p>
              </td>
              <td className="py-3 pr-4">
                <div className="h-1.5 w-full rounded-full bg-zinc-100">
                  {link.clicks > 0 && (
                    <div className="h-full rounded-full bg-[#ea580c]" style={{ width: `${Math.max(2, (link.clicks / max) * 100)}%` }} />
                  )}
                </div>
              </td>
              <td className="py-3 pr-4 text-right font-semibold tabular-nums text-zinc-900">{link.clicks.toLocaleString()}</td>
              <td className="py-3 text-right tabular-nums text-zinc-500">
                {views > 0 ? `${((link.clicks / views) * 100).toFixed(1)}%` : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
