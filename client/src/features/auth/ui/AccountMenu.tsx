import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ExternalLink, LogOut } from "lucide-react";
import { useAuth } from "../model/AuthContext";
import { useCurrentUser } from "@/shared/hooks/useCurrentUser";
import { useAccountIdentity } from "../model/useAccountIdentity";
import { publicProfileUrl } from "@/shared/config/site";
import { useFloatingPanel } from "@/shared/ui/lib/useFloatingPanel";

export type AccountMenuTrigger = {
  /** Attach to the button that opens the menu (used for positioning and focus). */
  ref: RefObject<HTMLButtonElement | null>;
  isOpen: boolean;
  toggle: () => void;
  /** Spread onto the trigger button for screen readers. */
  buttonProps: { "aria-haspopup": "menu"; "aria-expanded": boolean; type: "button" };
};

type AccountMenuProps = {
  /** Renders the button that opens the menu, e.g. the sidebar card or the top-bar avatar. */
  children: (trigger: AccountMenuTrigger) => ReactNode;
};

/**
 * Account menu (who you're signed in as, View my page, Sign out). Any button can open it,
 * so the sidebar profile card and the top-bar avatar show exactly the same menu.
 */
export function AccountMenu({ children }: AccountMenuProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data } = useCurrentUser();
  const { user, logout } = useAuth();
  const identity = useAccountIdentity();

  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const name = identity.name;
  // The email saved at sign-in covers the time the profile can't load.
  const email: string | undefined = data?.email ?? user?.email;
  const username: string | undefined = data?.username;

  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((open) => !open), []);

  const { style } = useFloatingPanel({
    isOpen,
    triggerRef,
    panelRef,
    onOutsideClick: close,
    panelHeight: 130,
    minWidth: 200,
  });

  // Escape closes the menu and returns focus to the button that opened it.
  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  function signOut() {
    setIsOpen(false);
    logout();
    // Drop cached account data so the next person on this browser never sees it.
    queryClient.clear();
    navigate("/login", { replace: true });
  }

  return (
    <>
      {children({
        ref: triggerRef,
        isOpen,
        toggle,
        buttonProps: { "aria-haspopup": "menu", "aria-expanded": isOpen, type: "button" },
      })}

      {isOpen &&
        style &&
        createPortal(
          <div
            ref={panelRef}
            role="menu"
            className="fixed z-[1000] overflow-hidden rounded-xl border border-zinc-700 bg-zinc-800 p-1 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
            style={style}
          >
            {/* Who you're signed in as */}
            <div className="px-2.5 pb-1.5 pt-1.5">
              <p className="truncate text-[13px] font-semibold text-white">{name || "Your account"}</p>
              {email && <p className="truncate text-[11px] text-zinc-400">{email}</p>}
            </div>

            <div className="my-0.5 h-px bg-zinc-700" />

            {username && (
              <a
                role="menuitem"
                href={publicProfileUrl(username)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={close}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-zinc-200 transition-colors hover:bg-zinc-700 hover:text-white"
              >
                <ExternalLink size={15} className="text-zinc-400" />
                View my page
              </a>
            )}

            <button
              type="button"
              role="menuitem"
              onClick={signOut}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
            >
              <LogOut size={15} />
              Sign out
            </button>
          </div>,
          document.body
        )}
    </>
  );
}
