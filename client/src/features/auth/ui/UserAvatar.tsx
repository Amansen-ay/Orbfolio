import { useState } from "react";
import { UserRound } from "lucide-react";
import type { AccountIdentity } from "../model/useAccountIdentity";

type UserAvatarProps = {
  identity: AccountIdentity;
  /** Tailwind size and text classes, e.g. "h-9 w-9 text-sm". */
  className: string;
  /** Placeholder shade: light for white bars, dark for the sidebar. */
  tone?: "light" | "dark";
};

/** The signed-in user's photo, else their initials, else a neutral person icon. A soft placeholder while loading. */
export function UserAvatar({ identity, className, tone = "light" }: UserAvatarProps) {
  // A photo that fails to load (offline, deleted) falls back to initials instead of a broken image.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const base = `flex shrink-0 items-center justify-center overflow-hidden rounded-full ${className}`;

  if (identity.avatar && failedSrc !== identity.avatar) {
    return <img src={identity.avatar} alt="" onError={() => setFailedSrc(identity.avatar ?? null)} className={`${base} object-cover`} />;
  }
  if (identity.initials) {
    return <span className={`${base} bg-orange-500 font-semibold tracking-wide text-white`}>{identity.initials}</span>;
  }
  if (identity.loading) {
    return <span aria-hidden className={`${base} animate-pulse motion-reduce:animate-none ${tone === "dark" ? "bg-zinc-700" : "bg-zinc-200"}`} />;
  }
  return (
    <span className={`${base} ${tone === "dark" ? "bg-zinc-700 text-zinc-300" : "bg-zinc-100 text-zinc-500"}`}>
      <UserRound size={18} strokeWidth={1.9} aria-hidden />
    </span>
  );
}
