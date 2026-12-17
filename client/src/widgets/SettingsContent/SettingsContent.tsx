import { Link, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Globe, Lock, LogOut, Mail, UserRound, type LucideIcon } from "lucide-react";
import { useCurrentUser } from "@/shared/hooks/useCurrentUser";
import { useUpdateVisibility } from "@/shared/hooks/useUpdateVisibility";
import { useAuth } from "@/features/auth/model/AuthContext";
import { displayProfileUrl } from "@/shared/config/site";
import { SettingsCard } from "./ui/SettingsCard";
import { SettingsSkeleton } from "./ui/SettingsSkeleton";
import { PasswordSection } from "./ui/PasswordSection";
import { DeleteAccountSection } from "./ui/DeleteAccountSection";

type SettingsUser = {
  firstName?: string;
  lastName?: string;
  email?: string;
  username?: string;
  isPublic?: boolean;
  createdAt?: string;
};

function InfoRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-3">
      <dt className="text-sm text-zinc-500">{label}</dt>
      <dd className="min-w-0 truncate text-sm font-medium text-zinc-900">{value || "—"}</dd>
    </div>
  );
}

function VisibilityOption({
  selected,
  icon: Icon,
  title,
  description,
  onSelect,
  disabled,
}: {
  selected: boolean;
  icon: LucideIcon;
  title: string;
  description: string;
  onSelect: () => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      disabled={disabled}
      className={`flex items-start gap-3 rounded-xl border p-4 text-left transition disabled:cursor-wait ${
        selected ? "border-orange-400 bg-orange-50/60 ring-4 ring-orange-100" : "border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50"
      }`}
    >
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${selected ? "bg-orange-500 text-white" : "bg-zinc-100 text-zinc-500"}`}>
        <Icon size={16} aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-zinc-900">{title}</span>
        <span className="mt-0.5 block text-xs leading-5 text-zinc-500">{description}</span>
      </span>
    </button>
  );
}

export function SettingsContent() {
  const { data, isPending } = useCurrentUser();
  const visibility = useUpdateVisibility();
  const { logout } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  if (isPending) {
    return (
      <main className="w-full p-5">
        <SettingsSkeleton />
      </main>
    );
  }

  const user = (data ?? {}) as SettingsUser;
  const isPublic = user.isPublic !== false;
  const accountName = [user.firstName, user.lastName].filter(Boolean).join(" ");
  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })
    : undefined;

  function signOut() {
    logout();
    // Drop cached account data so the next person on this browser never sees it.
    queryClient.clear();
    navigate("/login", { replace: true });
  }

  return (
    <main className="w-full p-5">
      <div className="stagger-in mx-auto flex max-w-5xl flex-col gap-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Settings</h1>
          <p className="mt-0.5 text-sm text-zinc-500">Your account, password and page visibility.</p>
        </div>

        <SettingsCard icon={UserRound} title="Account" description="The details you signed up with. Only you can see them.">
          <dl className="divide-y divide-zinc-100">
            <InfoRow label="Name" value={accountName} />
            <InfoRow label="Email" value={user.email} />
            <InfoRow label="Page link" value={user.username ? displayProfileUrl(user.username) : undefined} />
            <InfoRow label="Member since" value={memberSince} />
          </dl>
          <Link
            to="/profile"
            className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-orange-600 hover:underline"
          >
            Edit your public profile
            <ArrowRight size={14} aria-hidden />
          </Link>
        </SettingsCard>

        <SettingsCard icon={Globe} title="Page visibility" description="Choose who can see your page. You can change this any time.">
          <div role="radiogroup" aria-label="Page visibility" className="grid gap-3 sm:grid-cols-2">
            <VisibilityOption
              selected={isPublic}
              icon={Globe}
              title="Public"
              description="Anyone with your link can see your page."
              disabled={visibility.isPending}
              onSelect={() => !isPublic && visibility.mutate(true)}
            />
            <VisibilityOption
              selected={!isPublic}
              icon={Lock}
              title="Private"
              description="Visitors see a private notice, and visits aren't counted."
              disabled={visibility.isPending}
              onSelect={() => isPublic && visibility.mutate(false)}
            />
          </div>
          {visibility.isError && (
            <p role="alert" className="mt-3 text-sm font-medium text-red-600">
              Couldn't update visibility. Please try again.
            </p>
          )}
        </SettingsCard>

        <PasswordSection />

        <SettingsCard icon={LogOut} title="Sign out" description="Sign out of Orbfolio on this browser.">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 p-4">
            <p className="flex min-w-0 items-center gap-2 text-sm text-zinc-600">
              <Mail size={15} className="shrink-0 text-zinc-400" aria-hidden />
              <span className="truncate">
                Signed in as <span className="font-medium text-zinc-900">{user.email ?? "you"}</span>
              </span>
            </p>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-zinc-200 px-4 text-sm font-semibold text-zinc-700 transition hover:border-orange-200 hover:bg-orange-50"
            >
              <LogOut size={15} aria-hidden />
              Sign out
            </button>
          </div>
        </SettingsCard>

        <DeleteAccountSection username={user.username} />
      </div>
    </main>
  );
}
