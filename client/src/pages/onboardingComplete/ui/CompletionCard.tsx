import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Copy, Eye, PartyPopper } from "lucide-react";
import { useCurrentUser } from "@/shared/hooks/useCurrentUser";
import { displayProfileUrl, publicProfileUrl } from "@/shared/config/site";

const TOTAL_STEPS = 7;

type CurrentUser = {
  firstName?: string;
  lastName?: string;
  username?: string;
  displayName?: string;
  avatar?: string;
};

export function CompletionCard() {
  const navigate = useNavigate();
  const { data } = useCurrentUser();
  const user = (data ?? {}) as CurrentUser;
  const [copied, setCopied] = useState(false);

  const name = user.displayName || [user.firstName, user.lastName].filter(Boolean).join(" ");
  const profileUrl = user.username ? publicProfileUrl(user.username) : undefined;
  const profileLabel = user.username ? displayProfileUrl(user.username) : undefined;
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  async function copyLink() {
    if (!profileUrl) return;
    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked (e.g. insecure context); the link is still visible to copy by hand.
    }
  }

  return (
    <div className="w-full max-w-xl">
      {/* Step */}
      <p className="flex items-center gap-2 text-lg font-semibold text-emerald-600">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white">
          <Check size={14} strokeWidth={3} />
        </span>
        All steps complete
      </p>

      {/* Progress */}
      <div className="mt-4 flex gap-2">
        {Array.from({ length: TOTAL_STEPS }, (_, index) => (
          <div key={index} className="h-1.5 w-14 rounded-full bg-orange-500" />
        ))}
      </div>

      {/* Heading */}
      <h1 className="mt-6 flex items-center gap-4 text-5xl font-black leading-[1.05] text-slate-900">
        You're all set!
        <PartyPopper size={44} className="shrink-0 text-orange-500" />
      </h1>

      {/* Subtitle */}
      <p className="mt-3 text-lg leading-relaxed text-slate-500">
        Your profile is ready. Add your links from the dashboard, then share your orbit with the world.
      </p>

      {/* Profile Link Card */}
      <div className="mt-8 flex items-center gap-4 rounded-2xl border border-orange-100 bg-orange-50 p-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-orange-100 font-bold text-orange-500">
          {user.avatar ? (
            <img src={user.avatar} alt="" className="h-full w-full object-cover" />
          ) : (
            initials || "?"
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate font-bold text-slate-900">
            {profileLabel ?? "Your profile link"}
          </p>
          <p className="mt-0.5 text-sm text-slate-500">
            {copied ? "Link copied to clipboard!" : "Share your profile and start connecting!"}
          </p>
        </div>

        <button
          type="button"
          onClick={copyLink}
          disabled={!profileUrl}
          aria-label="Copy profile link"
          title="Copy link"
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition ${
            copied ? "bg-emerald-500 text-white" : "text-slate-600 hover:bg-white hover:text-orange-500"
          } disabled:opacity-40`}
        >
          {copied ? <Check size={20} strokeWidth={3} /> : <Copy size={20} />}
        </button>
      </div>

      {/* Buttons */}
      <div className="mt-10 flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate("/onboarding/dateofbirth")}
          className="flex h-14 items-center gap-2 rounded-2xl border border-slate-200 px-6 font-semibold text-slate-700 transition-all duration-300 hover:-translate-y-0.5 hover:bg-slate-50"
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <button
          type="button"
          onClick={() => navigate("/preview")}
          className="ml-auto flex h-14 items-center gap-2 rounded-2xl border border-slate-200 px-6 font-semibold text-slate-700 transition-all duration-300 hover:-translate-y-0.5 hover:bg-slate-50"
        >
          <Eye size={18} />
          Preview
        </button>

        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          className="flex h-14 items-center gap-2 rounded-2xl bg-orange-500 px-8 font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-orange-600"
        >
          Go to Dashboard
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
