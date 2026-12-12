import { ChevronDown } from "lucide-react";
import { AccountMenu } from "@/features/auth/ui/AccountMenu";
import { useCurrentUser } from "@/shared/hooks/useCurrentUser";

type ProfileMenuProps = {
  /** Sidebar expanded (shows name) or collapsed (avatar only). */
  isOpen: boolean;
};

/** The profile card at the bottom of the sidebar; clicking it opens the account menu. */
export function ProfileMenu({ isOpen: sidebarOpen }: ProfileMenuProps) {
  const { data } = useCurrentUser();
  const name: string = data?.displayName || [data?.firstName, data?.lastName].filter(Boolean).join(" ");
  const username: string | undefined = data?.username;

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
          {data?.avatar ? (
            <img src={data.avatar} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
          ) : (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-500 text-sm font-bold text-white">
              {name ? name[0].toUpperCase() : "?"}
            </span>
          )}

          {sidebarOpen && (
            <>
              <div className="sidebar-label-in ml-3 min-w-0 flex-1 text-left">
                <p className="truncate text-sm font-semibold text-white">{name || "Your profile"}</p>
                {username && <p className="truncate text-sm text-zinc-400">@{username}</p>}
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
