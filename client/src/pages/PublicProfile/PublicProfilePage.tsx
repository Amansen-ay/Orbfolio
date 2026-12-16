import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { ArrowRight, Link2, Lock, MapPin, RotateCw, UserRoundX } from "lucide-react";
import { usePublicProfile } from "@/shared/hooks/usePublicProfile";
import { isReservedUsername, publicProfileUrl } from "@/shared/config/site";
import { PageNotFound } from "@/pages/NotFound/NotFoundPage";
import type { PublicProfile } from "@/shared/api/publicProfile";
import { ProfileLinkList } from "./ui/ProfileLinkList";
import { profileThemeStyle, themeForProfile } from "./theme";
import { ShareButton } from "./ui/ShareButton";
import { OrbitCover } from "./ui/OrbitCover";
import { ProfileAvatar } from "./ui/ProfileAvatar";
import { SplitProfileLayout } from "./ui/SplitProfileLayout";
import { SpecialProfileLayout } from "./ui/SpecialProfileLayout";
import { BentoProfileLayout } from "./ui/BentoProfileLayout";
import { EditorialProfileLayout } from "./ui/EditorialProfileLayout";
import { CenteredProfileLayout } from "./ui/CenteredProfileLayout";
import { PhotoProfileLayout } from "./ui/PhotoProfileLayout";
import { isPhotoVariant } from "@/shared/config/photoTemplates";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { optionStyleVars } from "@/shared/config/appearanceOptions";

/** Public "orbit" page at /:username. No login needed: this is the page people share. */
export function PublicProfilePage() {
  const { username: rawUsername = "" } = useParams();
  // Usernames are stored lowercase, so /Ananya and /ananya open the same page.
  const username = rawUsername.toLowerCase();

  // App paths like /settings aren't usernames: show the normal 404 instead of a profile lookup.
  if (isReservedUsername(username)) return <PageNotFound />;

  return <PublicProfileView username={username} />;
}

function PublicProfileView({ username }: { username: string }) {
  const { data: loadedProfile, isLoading, error, refetch, isFetching } = usePublicProfile(username);
  // What the owner chose to hide in Customize > Content is left out before any layout sees it.
  const profile = loadedProfile && withHiddenFieldsRemoved(loadedProfile);
  const pageStyle = { ...profileThemeStyle(themeForProfile(profile)), ...optionStyleVars(profile?.appearance?.options) };

  const isNotFound = axios.isAxiosError(error) && error.response?.status === 404;
  const isPrivate = axios.isAxiosError(error) && error.response?.status === 403;
  const name = profile ? displayName(profile) : "";
  // Computers get the owner's desktop template; phones and tablets get the phone layout.
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  // "default" (phones) and "classic" (computers) are the built-in layout below.
  const template = isDesktop
    ? (profile?.appearance?.desktopTemplate ?? "classic")
    : (profile?.appearance?.template ?? "default");

  // Browser tab title, e.g. "Ananya Bhargav (@ananya) | Orbfolio".
  useEffect(() => {
    const previous = document.title;
    if (profile) document.title = `${name} (@${profile.username ?? username}) | Orbfolio`;
    else if (isNotFound) document.title = "Profile not found | Orbfolio";
    else if (isPrivate) document.title = "Private profile | Orbfolio";
    return () => {
      document.title = previous;
    };
  }, [profile, name, username, isNotFound, isPrivate]);

  const templateLayout =
    !profile ? null
    : template === "split" ? <SplitProfileLayout profile={profile} name={name} />
    : template === "special" ? <SpecialProfileLayout profile={profile} name={name} />
    : template === "bento" ? <BentoProfileLayout profile={profile} name={name} desktop={isDesktop} />
    : template === "editorial" ? <EditorialProfileLayout profile={profile} name={name} desktop={isDesktop} />
    : template === "soft" || template === "gradient" || template === "glass" || template === "dusk" ? (
        <CenteredProfileLayout profile={profile} name={name} variant={template} desktop={isDesktop} />
      )
    : isPhotoVariant(template) ? <PhotoProfileLayout profile={profile} name={name} variant={template} desktop={isDesktop} />
    : null;

  if (templateLayout) {
    return (
      <div className="min-h-dvh bg-(--pp-bg)" style={pageStyle}>
        {templateLayout}
      </div>
    );
  }

  return (
    // The owner's saved Appearance colors, or the default look while loading and for older accounts.
    <div className="relative min-h-dvh overflow-x-hidden bg-(--pp-bg)" style={pageStyle}>
      {/* Cover */}
      <OrbitCover />

      <div className="relative mx-auto flex min-h-dvh max-w-xl flex-col px-5">
        {/* Top bar */}
        <header className="flex items-center justify-between py-5">
          <Link to="/" className="text-xl font-black tracking-tight text-white">
            Orb<span className="text-(--pp-accent)">folio</span>
          </Link>

          {profile && <ShareButton url={publicProfileUrl(profile.username ?? username)} title={name} />}
        </header>

        <main className="flex-1 pb-10">
          {isLoading ? (
            <ProfileSkeleton />
          ) : profile ? (
            <ProfileContent profile={profile} name={name} />
          ) : isPrivate ? (
            <PrivateProfile username={username} />
          ) : isNotFound ? (
            <NotFound username={username} />
          ) : (
            <LoadFailed onRetry={() => refetch()} retrying={isFetching} />
          )}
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

function withHiddenFieldsRemoved(profile: PublicProfile): PublicProfile {
  const options = profile.appearance?.options;
  if (!options) return profile;
  return {
    ...profile,
    bio: options.showBio === false ? undefined : profile.bio,
    state: options.showLocation === false ? undefined : profile.state,
    country: options.showLocation === false ? undefined : profile.country,
  };
}

function displayName(profile: PublicProfile) {
  return profile.displayName?.trim() || [profile.firstName, profile.lastName].filter(Boolean).join(" ");
}

/* ---------- States ---------- */

function ProfileContent({ profile, name }: { profile: PublicProfile; name: string }) {
  const location = [profile.state, profile.country].filter(Boolean).join(", ");
  const linkCount = profile.links.length;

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
          {profile.username && <span className="text-(--pp-username)">@{profile.username}</span>}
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
          Links{linkCount > 0 && <span className="text-(--pp-accent)">· {linkCount}</span>}
        </span>
        <span className="h-px flex-1 bg-(--pp-border)" />
      </div>

      {/* Links */}
      <div className="mt-5 w-full text-left">
        {linkCount > 0 ? (
          <ProfileLinkList links={profile.links} />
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
      <div className="mt-12 w-full space-y-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-4 rounded-2xl border border-(--pp-border) bg-(--pp-surface) px-3 py-3">
            <div className="h-13 w-13 rounded-2xl bg-slate-100" />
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

function PrivateProfile({ username }: { username: string }) {
  return (
    <div className="fade-up mt-24 flex flex-col items-center rounded-[32px] border border-(--pp-border) bg-(--pp-surface) px-8 py-12 text-center shadow-[0_30px_80px_rgba(15,23,42,0.08)] sm:mt-32">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-(--pp-accent-soft) text-(--pp-accent)">
        <Lock size={28} />
      </span>
      <h1 className="mt-5 text-2xl font-black text-(--pp-heading)">This profile is private</h1>
      <p className="mt-2 max-w-sm text-(--pp-text)">
        <span className="font-semibold text-(--pp-heading)">@{username}</span> has hidden their page for now. Check back later!
      </p>
      <Link
        to="/"
        className="mt-7 rounded-xl border border-(--pp-border) px-5 py-3 font-semibold text-(--pp-heading) transition hover:bg-(--pp-accent-soft)"
      >
        Go home
      </Link>
    </div>
  );
}

function NotFound({ username }: { username: string }) {
  return (
    <div className="fade-up mt-24 flex flex-col items-center rounded-[32px] border border-orange-100 bg-white px-8 py-12 text-center shadow-[0_30px_80px_rgba(15,23,42,0.08)] sm:mt-32">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-orange-500">
        <UserRoundX size={30} />
      </span>
      <h1 className="mt-5 text-2xl font-black text-slate-900">This orbit doesn't exist (yet)</h1>
      <p className="mt-2 max-w-sm text-slate-500">
        Nobody has claimed <span className="font-semibold text-slate-800">@{username}</span>. It could be yours!
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          to={`/register?username=${encodeURIComponent(username)}`}
          className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-orange-600"
        >
          Claim @{username} <ArrowRight size={17} />
        </Link>
        <Link to="/" className="rounded-xl border border-slate-200 px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-50">
          Go home
        </Link>
      </div>
    </div>
  );
}

function LoadFailed({ onRetry, retrying }: { onRetry: () => void; retrying: boolean }) {
  return (
    <div className="fade-up mt-24 flex flex-col items-center rounded-[32px] border border-slate-200 bg-white px-8 py-12 text-center shadow-[0_30px_80px_rgba(15,23,42,0.08)] sm:mt-32">
      <h1 className="text-2xl font-black text-slate-900">Couldn't load this profile</h1>
      <p className="mt-2 text-slate-500">Check your connection and try again.</p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:opacity-60"
      >
        <RotateCw size={17} className={retrying ? "animate-spin" : ""} />
        {retrying ? "Retrying..." : "Try again"}
      </button>
    </div>
  );
}
