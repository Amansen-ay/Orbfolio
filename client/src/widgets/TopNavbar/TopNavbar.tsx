import { Bell, Search, PanelLeftClose } from "lucide-react";

type TopNavbarProps = {
    onToggleSidebar: () => void;
};
import { useLocation } from 'react-router-dom';
import {useCurrentUser} from '@/shared/hooks/useCurrentUser';
import { findNavItem } from '@/shared/config/appNavigation';
import { AccountMenu } from '@/features/auth/ui/AccountMenu';

export function TopNavbar({ onToggleSidebar }: TopNavbarProps) {
    const { data } = useCurrentUser();
    const { pathname } = useLocation();
    const page = findNavItem(pathname);
    return (
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-zinc-200 bg-white px-6">

            {/* Left */}
            <div className="flex items-center gap-4">
                <button
                    onClick={onToggleSidebar}
                    className="
        flex
        h-9
        w-9
        items-center
        justify-center
        rounded-lg
        border
        border-zinc-200
        transition
        hover:bg-zinc-100
    "
                >
                    <PanelLeftClose size={18} />
                </button>
                <div>
                    {/* key re-runs the fade when the page changes */}
                    <h1 key={pathname} className="page-enter text-xl font-bold leading-tight text-zinc-900">
                        {page?.label ?? "Orbfolio"}
                    </h1>

                    <p key={`${pathname}-sub`} className="page-enter text-xs text-zinc-500">
                        {page?.subtitle}
                    </p>
                </div>
            </div>



            {/* Right */}

            <div className="flex items-center gap-3">

                {/* Search */}

                <button
                    className="
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-xl
            border
            border-zinc-200
            text-zinc-500
            transition-all
            duration-200
            hover:border-orange-300
            hover:bg-orange-50
            hover:text-orange-500
          "
                >
                    <Search size={17} />
                </button>

                {/* Notification */}

                <button
                    className="
            relative
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-xl
            border
            border-zinc-200
            text-zinc-500
            transition-all
            duration-200
            hover:border-orange-300
            hover:bg-orange-50
            hover:text-orange-500
          "
                >
                    <Bell size={17} />

                    <span
                        className="
              absolute
              -right-1
              -top-1
              flex
              h-4
              w-4
              items-center
              justify-center
              rounded-full
              bg-orange-500
              text-[10px]
              font-semibold
              text-white
            "
                    >
                        2
                    </span>
                </button>

                {/* Avatar: opens the same account menu as the sidebar profile card */}
                <AccountMenu>
                    {({ ref, isOpen, toggle, buttonProps }) => (
                        <button
                            ref={ref}
                            {...buttonProps}
                            onClick={toggle}
                            aria-label="Account menu"
                            className={`overflow-hidden rounded-full ring-2 transition-all duration-200 ${isOpen ? "ring-orange-500" : "ring-orange-200 hover:ring-orange-500"}`}
                        >
                            {data?.avatar ? (
                                <img src={data.avatar} alt="" className="h-9 w-9 object-cover" />
                            ) : (
                                <span className="flex h-9 w-9 items-center justify-center bg-orange-500 text-sm font-bold text-white">
                                    {(data?.displayName || data?.firstName || "?")[0].toUpperCase()}
                                </span>
                            )}
                        </button>
                    )}
                </AccountMenu>

            </div>
        </header>
    );
}