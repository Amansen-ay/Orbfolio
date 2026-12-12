import { NavLink, useLocation } from "react-router-dom";
import { APP_NAVIGATION, findNavItem } from "@/shared/config/appNavigation";
import { ProfileMenu } from "./ui/ProfileMenu";

// Item height (h-11 = 44px) + gap between items (gap-2 = 8px): how far the highlight slides per item.
const ITEM_HEIGHT = 44;
const ITEM_GAP = 8;

type SidebarProps = {
  isOpen: boolean;
};

export function Sidebar({ isOpen }: SidebarProps) {
  const { pathname } = useLocation();

  const activeItem = findNavItem(pathname);
  const activeIndex = activeItem ? APP_NAVIGATION.indexOf(activeItem) : -1;


  return (
    <aside
      className={`
        sticky top-0 flex h-screen flex-col bg-zinc-900 py-6
        transition-[width,padding] duration-300 ease-in-out
        ${isOpen ? "w-56 px-4" : "w-20 px-2"}
      `}
    >
      {/* Logo */}
      <div className={`flex items-center ${isOpen ? "justify-start px-2" : "justify-center"}`}>
        <h1 className="whitespace-nowrap text-3xl font-black tracking-tight">
          <span className="text-white">Orb</span>
          {isOpen && <span className="sidebar-label-in text-orange-500">folio</span>}
        </h1>
      </div>

      {/* Navigation */}
      <nav className="relative mt-6 flex flex-1 flex-col gap-2">
        {/* Sliding highlight: moves to the active item instead of jumping */}
        <div
          aria-hidden="true"
          className={`
            pointer-events-none absolute inset-x-0 top-0 rounded-xl bg-orange-500 shadow-lg shadow-orange-500/25
            transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]
            ${activeIndex === -1 ? "opacity-0" : "opacity-100"}
          `}
          style={{
            height: ITEM_HEIGHT,
            transform: `translateY(${Math.max(activeIndex, 0) * (ITEM_HEIGHT + ITEM_GAP)}px)`,
          }}
        />

        {APP_NAVIGATION.map(({ label, icon: Icon, url }) => (
          // NavLink knows the current URL and sets aria-current="page" on the active item.
          <NavLink
            key={url}
            to={url}
            title={isOpen ? undefined : label}
            className={({ isActive }) => `
              group relative z-10 flex h-11 items-center rounded-xl
              transition-colors duration-200
              ${isOpen ? "justify-start gap-3 px-3" : "justify-center"}
              ${isActive ? "text-white" : "text-zinc-300 hover:bg-zinc-800 hover:text-white"}
            `}
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={20}
                  className={`shrink-0 transition-transform duration-200 ${isActive ? "scale-110" : "group-hover:scale-110"}`}
                />

                {isOpen && (
                  <span className="sidebar-label-in whitespace-nowrap font-medium transition-transform duration-200 group-hover:translate-x-0.5">
                    {label}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Profile + sign out menu */}
      <ProfileMenu isOpen={isOpen} />
    </aside>
  );
}
