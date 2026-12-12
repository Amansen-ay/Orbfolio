import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "@/widgets/Sidebar/Sidebar";
import { TopNavbar } from "@/widgets/TopNavbar/TopNavbar";

/**
 * Shell for the signed-in app (dashboard, links, appearance, ...). The sidebar and top bar
 * stay mounted while you move between pages, so the sidebar can animate its highlight and
 * keeps its open/collapsed state; only the page content below the top bar changes.
 */
export function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { pathname } = useLocation();

  return (
    <section className="flex">
      <Sidebar isOpen={isSidebarOpen} />

      <main className="flex h-screen min-w-0 flex-1 flex-col overflow-hidden">
        <TopNavbar onToggleSidebar={() => setIsSidebarOpen((open) => !open)} />

        <section className="flex-1 overflow-y-auto">
          {/* key restarts the fade-in animation on every page change */}
          <div key={pathname} className="page-enter">
            <Outlet />
          </div>
        </section>
      </main>
    </section>
  );
}
