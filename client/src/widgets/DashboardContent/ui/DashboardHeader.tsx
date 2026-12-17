import { useState } from "react";
import { Check, Copy, ExternalLink, Lock } from "lucide-react";
import { displayProfileUrl, publicProfileUrl } from "@/shared/config/site";
import { VisibilityMenu } from "./VisibilityMenu";
import { buttonPrimary } from "./buttonStyles";

type DashboardHeaderProps = {
  firstName?: string;
  username?: string;
  isPublic: boolean;
};

function greeting(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/** Greeting, plus the page link with its status, copy, visibility and open actions. */
export function DashboardHeader({ firstName, username, isPublic }: DashboardHeaderProps) {
  const [copied, setCopied] = useState(false);
  const url = username ? publicProfileUrl(username) : undefined;

  async function copy() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked; the link stays visible to copy by hand.
    }
  }

  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          {greeting(new Date().getHours())}
          {firstName ? `, ${firstName}` : ""}
        </h1>
        <p className="mt-1 text-sm text-zinc-500">Here's how your page is doing and what to do next.</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* Page link with status */}
        <div className="flex h-9 min-w-0 items-center rounded-lg border border-zinc-200 bg-white shadow-sm">
          <span
            className={`ml-3 inline-flex shrink-0 items-center gap-1.5 text-xs font-medium ${isPublic ? "text-green-700" : "text-zinc-500"}`}
            title={isPublic ? "Anyone with the link can see your page" : "Your page is hidden from visitors"}
          >
            {isPublic ? (
              <span className="relative flex h-2 w-2">
                <span className="h-2 w-2 rounded-full bg-green-500" />
              </span>
            ) : (
              <Lock size={12} aria-hidden />
            )}
            {isPublic ? "Live" : "Private"}
          </span>
          <span className="mx-3 h-4 w-px bg-zinc-200" aria-hidden />
          {url ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="max-w-[240px] truncate text-sm text-zinc-700 hover:text-zinc-900 hover:underline"
            >
              {displayProfileUrl(username!)}
            </a>
          ) : (
            <span className="text-sm text-zinc-400">No username yet</span>
          )}
          <button
            type="button"
            onClick={copy}
            disabled={!url}
            aria-label="Copy page link"
            title={copied ? "Copied" : "Copy link"}
            className="ml-2 flex h-full w-9 shrink-0 items-center justify-center border-l border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-50 hover:text-zinc-900 disabled:opacity-50"
          >
            {copied ? <Check size={15} className="text-green-600" /> : <Copy size={15} />}
          </button>
        </div>

        <VisibilityMenu isPublic={isPublic} />

        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={!url}
          className={`${buttonPrimary} ${url ? "" : "pointer-events-none opacity-60"}`}
        >
          View page
          <ExternalLink size={14} aria-hidden />
        </a>
      </div>
    </div>
  );
}
