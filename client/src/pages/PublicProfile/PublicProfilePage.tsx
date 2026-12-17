import { useEffect, useRef, type MouseEvent } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { usePublicProfile } from "@/shared/hooks/usePublicProfile";
import { isReservedUsername } from "@/shared/config/site";
import { PageNotFound } from "@/pages/NotFound/NotFoundPage";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { trackClick, trackView } from "@/shared/api/analytics";
import { safeHref } from "./linkUtils";
import { displayName, withHiddenFieldsRemoved } from "./profileView";
import { ProfileTemplate } from "./ui/ProfileTemplate";
import { ProfileLoadFailed, ProfileNotFound, ProfileOffline, ProfilePrivate } from "./ui/ProfileStatus";
import { requestProblem } from "@/shared/api/requestProblem";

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
  const { data: loadedProfile, isLoading, error, refetch, isFetching, fetchStatus } = usePublicProfile(username);
  // What the owner chose to hide in Customize > Content is left out before any layout sees it.
  const profile = loadedProfile && withHiddenFieldsRemoved(loadedProfile);

  // Analytics: one view per page load (the ref stops React's dev double-run from counting twice).
  const trackedFor = useRef<string | null>(null);
  const ownerUsername = loadedProfile?.username;
  useEffect(() => {
    if (!ownerUsername || trackedFor.current === ownerUsername) return;
    trackedFor.current = ownerUsername;
    trackView(ownerUsername);
  }, [ownerUsername]);

  // Analytics: any click on one of the owner's links, in any template (buttons, tiles, featured cards, social icons).
  function handleLinkClick(event: MouseEvent<HTMLDivElement>) {
    if (!profile?.username) return;
    const anchor = (event.target as HTMLElement).closest("a[href]");
    const href = anchor?.getAttribute("href");
    if (!href) return;
    const link = profile.links.find((item) => safeHref(item.url) === href);
    if (link) trackClick(profile.username, link.id);
  }

  const isNotFound = axios.isAxiosError(error) && error.response?.status === 404;
  const isPrivate = axios.isAxiosError(error) && error.response?.status === 403;
  const name = profile ? displayName(profile) : "";
  // Computers get the owner's desktop template; phones and tablets get the phone layout.
  const isDesktop = useMediaQuery("(min-width: 1024px)");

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

  // Offline before anything loaded: the request is paused, not failed, so say so instead of loading forever.
  if (!profile && fetchStatus === "paused") return <ProfileOffline />;

  // Nothing to show: a plain status screen instead of the profile chrome.
  if (!isLoading && !profile) {
    if (requestProblem(error) === "offline") return <ProfileOffline />;
    if (isPrivate) return <ProfilePrivate username={username} />;
    if (isNotFound) return <ProfileNotFound username={username} />;
    return <ProfileLoadFailed onRetry={() => refetch()} retrying={isFetching} unreachable={requestProblem(error) === "unreachable"} />;
  }

  return <ProfileTemplate profile={profile} username={username} desktop={isDesktop} onLinkClick={handleLinkClick} />;
}
