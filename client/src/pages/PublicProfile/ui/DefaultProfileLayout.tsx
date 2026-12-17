import { Link } from "react-router-dom";
import { ArrowRight, Link2, MapPin } from "lucide-react";
import type { PublicProfile } from "@/shared/api/publicProfile";
import { publicProfileUrl } from "@/shared/config/site";
import { PageFlow } from "@/shared/ui/PageBlocks";
import { getPreviewIcon } from "@/widgets/DashboardContent/ui/previewIcon";
import { ProfileLinkList } from "./ProfileLinkList";
import { ShareButton } from "./ShareButton";
import { OrbitCover } from "./OrbitCover";
import { ProfileAvatar } from "./ProfileAvatar";

/** Orbfolio Default (phones) and Orbit Classic (computers): the built-in look. No profile yet shows a skeleton. */
export function DefaultProfileLayout({ profile, name, username }: { profile?: PublicProfile; name: string; username: string }) {
  return (
    <div className="relative min-h-[var(--pp-vh,100dvh)] overflow-x-hidden">
      {/* Cover */}
      <OrbitCover />

      <div className="relative mx-auto flex min-h-[var(--pp-vh,100dvh)] max-w-[620px] flex-col px-5">
        {/* Top bar */}
        <header className="flex items-center justify-between py-5">
          <Link to="/" className="text-xl font-black tracking-tight text-white">
            Orb<span className="text-(--pp-accent)">folio</span>
          </Link>

          {profile && <ShareButton url={publicProfileUrl(profile.username ?? username)} title={name} />}
        </header>

        <main className="flex-1 pb-10">
          {profile ? <ProfileContent profile={profile} name={name} /> : <ProfileSkeleton />}
        </main>

        {/* Footer */}
        <footer className="flex flex-col items-center gap-3 pb-8 text-center">
          <Link
            to="/register"
            className="group inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-zinc-900/10 transition hover:-translate-y-0.5 hover:bg-zinc-800"
          >
            Create your own Orbfolio
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
          <p className="text-xs text-(--pp-text)">
            Made with <span className="font-semibold text-(--pp-accent)">Orbfolio</span>
          </p>
        </footer>
      </div>
    </div>
  );
}


function ProfileContent({ profile, name }: { profile: PublicProfile; name: string }) {
  const location = [profile.state, profile.country].filter(Boolean).join(", ");
  const linkCount = profile.links.length;
  // The label sits over links and blocks alike: count only links when that's all there is, else every item.
  const itemCount = linkCount + profile.blocks.filter((block) => block.type !== "header").length;
  const countLabel = profile.blocks.length > 0 ? "On this page" : "Links";
  const shownCount = profile.blocks.length > 0 ? itemCount : linkCount;

  return (
    <div className="flex flex-col items-center pt-16 text-center sm:pt-24">
      {/* Avatar: gradient ring + a gap in the page color, so the photo reads clearly against the dark cover */}
      <div className="fade-up">
        <ProfileAvatar src={profile.avatar} name={name} />
      </div>

      {/* Identity */}
      <h1
        className="fade-up mt-6 text-4xl font-black tracking-[-0.03em] text-(--pp-heading) sm:text-5xl"
        style={{ animationDelay: "50ms" }}
      >
        {name}
      </h1>

      {/* One quiet line of facts: @username · location */}
      {(profile.username || location) && (
        <p
          className="fade-up mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm font-medium"
          style={{ animationDelay: "80ms" }}
        >
          {profile.username && <span className="text-(--pp-username-on-bg)">@{profile.username}</span>}
          {profile.username && location && <span className="h-1 w-1 rounded-full bg-(--pp-text) opacity-40" />}
          {location && (
            <span className="inline-flex items-center gap-1 text-(--pp-text)">
              <MapPin size={14} className="text-(--pp-accent)" />
              {location}
            </span>
          )}
        </p>
      )}

      {profile.bio && (
        <p
          className="fade-up mt-5 max-w-md whitespace-pre-line break-words text-[17px] leading-7 text-(--pp-text)"
          style={{ animationDelay: "110ms" }}
        >
          {profile.bio}
        </p>
      )}

      {/* Section label */}
      <div className="fade-up mt-10 flex w-full items-center gap-3" style={{ animationDelay: "140ms" }}>
        <span className="h-px flex-1 bg-(--pp-border)" />
        <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-(--pp-text)">
          <span className="h-1.5 w-1.5 rounded-full bg-(--pp-accent) shadow-[0_0_8px_var(--pp-accent)]" />
          {countLabel}{shownCount > 0 && <span className="text-(--pp-accent)">· {shownCount}</span>}
        </span>
        <span className="h-px flex-1 bg-(--pp-border)" />
      </div>

      {/* Links */}
      <div className="mt-5 w-full text-left">
        {linkCount > 0 || profile.blocks.length > 0 ? (
          <PageFlow
            template="default"
            links={profile.links}
            blocks={profile.blocks}
            linkIcon={getPreviewIcon}
            renderLinks={(run, start) => <ProfileLinkList links={run} start={start} />}
          />
        ) : (
          <div
            className="fade-up flex flex-col items-center rounded-2xl border border-dashed border-(--pp-border) bg-(--pp-surface) px-6 py-10 text-center"
            style={{ animationDelay: "160ms" }}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-(--pp-accent-soft) text-(--pp-accent)">
              <Link2 size={20} />
            </span>
            <p className="mt-3 font-semibold text-(--pp-heading)">No links yet</p>
            <p className="mt-1 text-sm text-(--pp-text)">{name.split(" ")[0]} hasn't added any links. Check back soon!</p>
          </div>
        )}
      </div>

    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="flex animate-pulse flex-col items-center pt-16 sm:pt-24" aria-label="Loading profile">
      <div className="h-[146px] w-[146px] rounded-full border-[6px] border-(--pp-bg) bg-slate-200 shadow-lg" />
      <div className="mt-6 h-10 w-60 rounded-full bg-slate-200" />
      <div className="mt-4 h-4 w-48 rounded-full bg-slate-200/70" />
      <div className="mt-6 h-4 w-72 rounded-full bg-slate-200/70" />
      <div className="mt-12 flex w-full flex-col gap-3.5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex min-h-14 items-center gap-3 rounded-2xl border border-(--pp-border) bg-(--pp-surface) px-4 py-2.5">
            <div className="h-5 w-5 rounded bg-slate-200" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-32 rounded bg-slate-200" />
              <div className="h-3 w-24 rounded bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
