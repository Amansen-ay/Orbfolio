import { ChevronDown } from "lucide-react";
import { AccountMenu } from "@/features/auth/ui/AccountMenu";
import { useAccountIdentity } from "@/features/auth/model/useAccountIdentity";
import { UserAvatar } from "@/features/auth/ui/UserAvatar";

type ProfileMenuProps = {
  /** Sidebar expanded (shows name) or collapsed (avatar only). */
  isOpen: boolean;
};

/** The profile card at the bottom of the sidebar; clicking it opens the account menu. */
export function ProfileMenu({ isOpen: sidebarOpen }: ProfileMenuProps) {
  const identity = useAccountIdentity();
  const { name, username, loading } = identity;

  return (
    <AccountMenu>
      {({ ref, isOpen, toggle, buttonProps }) => (
        <button
          ref={ref}
          {...buttonProps}
          onClick={toggle}
          title={sidebarOpen ? undefined : name || "Your profile"}
          className={`
            flex items-center rounded-2xl border p-3 transition-colors duration-300
            ${isOpen ? "border-zinc-600 bg-zinc-700" : "border-zinc-800 bg-zinc-800 hover:bg-zinc-700"}
            ${sidebarOpen ? "" : "justify-center"}
          `}
        >
          <UserAvatar identity={identity} tone="dark" className="h-10 w-10 text-sm" />

          {sidebarOpen && (
            <>
              <div className="sidebar-label-in ml-3 min-w-0 flex-1 text-left">
                {loading ? (
                  <span aria-hidden className="block space-y-1.5">
                    <span className="block h-3.5 w-24 animate-pulse rounded bg-zinc-700 motion-reduce:animate-none" />
                    <span className="block h-3 w-16 animate-pulse rounded bg-zinc-700/70 motion-reduce:animate-none" />
                  </span>
                ) : (
                  <>
                    <p className="truncate text-sm font-semibold text-white">{name || "Your account"}</p>
                    {username && <p className="truncate text-sm text-zinc-400">@{username}</p>}
                  </>
                )}
              </div>

              <ChevronDown
                size={18}
                className={`sidebar-label-in shrink-0 text-zinc-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
              />
            </>
          )}
        </button>
      )}
    </AccountMenu>
  );
}
