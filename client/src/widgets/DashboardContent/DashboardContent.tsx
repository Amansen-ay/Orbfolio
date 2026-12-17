import { AlertCircle, RotateCw } from "lucide-react";
import { problemSentence } from "@/shared/api/requestProblem";
import { useCurrentUser } from "@/shared/hooks/useCurrentUser";
import { useCurrentLinks } from "@/shared/hooks/useCurrentLinks";
import { DashboardHeader } from "./ui/DashboardHeader";
import { DashboardHeaderSkeleton } from "./ui/DashboardHeaderSkeleton";
import { StatsRow } from "./ui/StatsRow";
import { SetupChecklist, type SetupStep } from "./ui/SetupChecklist";
import { LinksCard } from "./ui/LinksCard";
import { ShortcutsCard } from "./ui/ShortcutsCard";
import { LivePreviewCard } from "./ui/LivePreviewCard";
import { buttonSecondary } from "./ui/buttonStyles";

type DashboardUser = {
  firstName?: string;
  displayName?: string;
  username?: string;
  avatar?: string;
  bio?: string;
  isPublic?: boolean;
  appearance?: unknown;
};

type DashboardLink = { isActive: boolean };

function setupSteps(user: DashboardUser, links: DashboardLink[]): SetupStep[] {
  return [
    { id: "username", label: "Claim your username", description: "Your page link uses it", done: Boolean(user.username), to: "/profile" },
    { id: "photo", label: "Add a profile photo", description: "Pages with a photo feel more trustworthy", done: Boolean(user.avatar), to: "/profile" },
    { id: "bio", label: "Write a short bio", description: "Tell visitors who you are in a line", done: Boolean(user.bio?.trim()), to: "/profile" },
    { id: "link", label: "Add your first link", description: "Your website, socials or latest work", done: links.some((link) => link.isActive), to: "/mylinks" },
    { id: "template", label: "Choose a template", description: "Pick how your page looks", done: Boolean(user.appearance), to: "/templates" },
  ];
}

export function DashboardContent() {
  const { data, isPending, isError, error, refetch, isFetching } = useCurrentUser();
  const { data: linksData } = useCurrentLinks();

  const user = (data ?? {}) as DashboardUser;
  const links = (linksData ?? []) as DashboardLink[];
  const isPublic = user.isPublic !== false;
  const steps = data ? setupSteps(user, links) : [];
  const setupDone = steps.every((step) => step.done);
  const firstName = (user.displayName || user.firstName || "").trim().split(/\s+/)[0] || undefined;

  return (
    <main className="w-full p-6">
      <div className="stagger-in mx-auto flex max-w-[1280px] flex-col gap-6">
        {isError && (
          <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
            <AlertCircle size={18} className="shrink-0 text-red-600" aria-hidden />
            <p className="min-w-0 flex-1 text-sm text-red-800">
              <span className="font-medium">We couldn't load your account.</span> {problemSentence(error)}
            </p>
            <button type="button" onClick={() => refetch()} disabled={isFetching} className={buttonSecondary}>
              <RotateCw size={14} className={isFetching ? "animate-spin" : ""} aria-hidden />
              Retry
            </button>
          </div>
        )}

        {isPending ? <DashboardHeaderSkeleton /> : <DashboardHeader firstName={firstName} username={user.username} isPublic={isPublic} />}

        <StatsRow activeLinks={linksData ? links.filter((link) => link.isActive).length : undefined} totalLinks={linksData ? links.length : undefined} />

        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="stagger-in flex min-w-0 flex-col gap-6">
            {data && !setupDone && <SetupChecklist steps={steps} />}
            <LinksCard />
            <ShortcutsCard />
          </div>

          <aside className="xl:sticky xl:top-6">
            <LivePreviewCard />
          </aside>
        </div>
      </div>
    </main>
  );
}
