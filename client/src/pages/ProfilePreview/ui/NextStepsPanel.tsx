import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, ChevronRight, Copy, Link2, Palette, Share2, type LucideIcon } from "lucide-react";
import { useCurrentUser } from "@/shared/hooks/useCurrentUser";
import { useCurrentLinks } from "@/shared/hooks/useCurrentLinks";
import { displayProfileUrl, publicProfileUrl } from "@/shared/config/site";

type CurrentUser = {
  username?: string;
  displayName?: string;
  bio?: string;
  avatar?: string;
  country?: string;
};

type ServerLink = { id: string; isActive: boolean };

export function NextStepsPanel() {
  const navigate = useNavigate();
  const { data } = useCurrentUser();
  const { data: linksData } = useCurrentLinks();
  const [copied, setCopied] = useState(false);

  const user = (data ?? {}) as CurrentUser;
  const links = (linksData ?? []) as ServerLink[];
  const activeLinkCount = links.filter((link) => link.isActive).length;
  const profileUrl = user.username ? publicProfileUrl(user.username) : undefined;
  const profileLabel = user.username ? displayProfileUrl(user.username) : undefined;

  // What makes a profile "complete": what onboarding asks for, plus at least one link.
  const checks = [
    Boolean(user.displayName),
    Boolean(user.username),
    Boolean(user.avatar),
    Boolean(user.bio),
    Boolean(user.country),
    activeLinkCount > 0,
  ];
  const strength = Math.round((checks.filter(Boolean).length / checks.length) * 100);

  async function copyLink() {
    if (!profileUrl) return;
    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked; the link is still shown below.
    }
  }

  return (
    <div className="w-full rounded-3xl border border-orange-100 bg-white/80 p-6 shadow-[0_20px_50px_rgba(15,23,42,0.06)] backdrop-blur">
      {/* Profile strength */}
      <div className="flex items-baseline justify-between">
        <p className="font-bold text-slate-900">Profile strength</p>
        <p className="text-sm font-bold text-orange-500">{strength}%</p>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-orange-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 transition-all duration-700"
          style={{ width: `${strength}%` }}
        />
      </div>
      <p className="mt-2 text-sm text-slate-500">
        {strength === 100 ? "Your orbit is complete. Time to share it!" : "A few more touches and your orbit is ready to share."}
      </p>

      <p className="mt-6 text-xs font-bold uppercase tracking-[0.15em] text-slate-400">Next steps</p>

      <div className="mt-3 space-y-2.5">
        <StepRow
          icon={Link2}
          title="Add your links"
          subtitle={activeLinkCount > 0 ? `${activeLinkCount} ${activeLinkCount === 1 ? "link" : "links"} added` : "Portfolio, GitHub, socials…"}
          done={activeLinkCount > 0}
          onClick={() => navigate("/mylinks")}
        />
        <StepRow
          icon={Palette}
          title="Customize appearance"
          subtitle="Pick a template and your colors"
          onClick={() => navigate("/appearance")}
        />
        <StepRow
          icon={Share2}
          title={copied ? "Link copied!" : "Share your profile"}
          subtitle={profileLabel ?? "Set a username first"}
          done={copied}
          trailing={copied ? <Check size={18} className="text-emerald-500" /> : <Copy size={16} className="text-slate-400 group-hover:text-orange-500" />}
          onClick={copyLink}
          disabled={!profileUrl}
        />
      </div>
    </div>
  );
}

type StepRowProps = {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  onClick: () => void;
  done?: boolean;
  disabled?: boolean;
  trailing?: React.ReactNode;
};

function StepRow({ icon: Icon, title, subtitle, onClick, done = false, disabled = false, trailing }: StepRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="group flex w-full items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 text-left transition hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-sm disabled:pointer-events-none disabled:opacity-50"
    >
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
          done ? "bg-emerald-50 text-emerald-500" : "bg-orange-50 text-orange-500"
        }`}
      >
        {done ? <Check size={18} strokeWidth={3} /> : <Icon size={18} />}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-slate-900">{title}</span>
        <span className="block truncate text-xs text-slate-500">{subtitle}</span>
      </span>

      {trailing ?? <ChevronRight size={18} className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-orange-500" />}
    </button>
  );
}
