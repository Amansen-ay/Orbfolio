import { useEffect, useState } from "react";
import { LoadError } from "@/shared/ui/LoadError";
import { ProfileSkeleton } from "./ui/ProfileSkeleton";
import { useCurrentUser } from "@/shared/hooks/useCurrentUser";
import { ProfileEditor } from "./ui/ProfileEditor";
import type { CurrentUser } from "./model/profileForm";

export function ProfileContent() {
  const { data, isPending, isError, error, refetch, isFetching } = useCurrentUser();
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (!justSaved) return;
    const timer = setTimeout(() => setJustSaved(false), 2500);
    return () => clearTimeout(timer);
  }, [justSaved]);

  if (isPending) {
    return (
      <main className="w-full p-5">
        <ProfileSkeleton />
      </main>
    );
  }

  if (isError || !data) {
    return (
      <main className="w-full p-5">
        <div className="fade-up-in mb-5">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Profile</h1>
          <p className="mt-0.5 text-sm text-zinc-500">This is what visitors see at the top of your page.</p>
        </div>
        <LoadError subject="your profile" error={error} onRetry={() => refetch()} retrying={isFetching} />
      </main>
    );
  }

  const user = data as CurrentUser;

  return (
    <main className="w-full p-5">
      <div>
        {/* A new key after each save resets the form to the saved values. */}
        <ProfileEditor key={user.updatedAt ?? "profile"} user={user} justSaved={justSaved} onSaved={() => setJustSaved(true)} />
      </div>
    </main>
  );
}
