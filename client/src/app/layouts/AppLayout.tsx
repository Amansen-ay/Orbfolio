import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "@/widgets/Sidebar/Sidebar";
import { TopNavbar } from "@/widgets/TopNavbar/TopNavbar";
import { ConnectionBanner } from "@/widgets/ConnectionBanner/ConnectionBanner";
import { useWaitingForNetwork } from "@/shared/hooks/useOnlineStatus";
import { OfflineState } from "@/shared/ui/OfflineState";

/**
 * Shell for the signed-in app (dashboard, links, appearance, ...). The sidebar and top bar
 * stay mounted while you move between pages, so the sidebar can animate its highlight and
 * keeps its open/collapsed state; only the page content below the top bar changes.
 */
export function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { pathname } = useLocation();
  // Offline with nothing loaded for this page yet: say so instead of showing its skeleton forever.
  const waitingForNetwork = useWaitingForNetwork();

  return (
    // Only the content area scrolls; the window never does, so the sidebar always fills the height.
    <section className="flex h-screen overflow-hidden">
      <Sidebar isOpen={isSidebarOpen} />

      <main className="flex h-screen min-w-0 flex-1 flex-col overflow-hidden">
        <TopNavbar onToggleSidebar={() => setIsSidebarOpen((open) => !open)} />
        <ConnectionBanner />

        {/* relative: absolutely positioned children (e.g. sr-only labels) stay inside this scroller
            instead of stretching the whole window. */}
        <section className="relative flex-1 overflow-y-auto">
          {/* key restarts the fade-in animation on every page change */}
          {/* The page stays mounted while hidden, so its paused requests carry on when the connection returns. */}
          <div key={pathname} className="page-enter" hidden={waitingForNetwork}>
            <Outlet />
          </div>
          {waitingForNetwork && (
            <div className="p-6">
              <OfflineState className="mx-auto max-w-2xl" />
            </div>
          )}
        </section>
      </main>
    </section>
  );
}
