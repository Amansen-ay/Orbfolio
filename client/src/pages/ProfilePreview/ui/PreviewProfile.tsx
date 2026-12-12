import { Link2, MapPin } from "lucide-react";
import { useCurrentUser } from "@/shared/hooks/useCurrentUser";
import { useCurrentLinks } from "@/shared/hooks/useCurrentLinks";
import { getPreviewIcon } from "@/widgets/DashboardContent/ui/previewIcon";

// The phone has a fixed height and doesn't scroll, so only this many links are shown.
const MAX_VISIBLE_LINKS = 5;

type CurrentUser = {
  firstName?: string;
  lastName?: string;
  username?: string;
  displayName?: string;
  bio?: string;
  avatar?: string;
  country?: string;
  state?: string;
};

type ServerLink = {
  id: string;
  title: string;
  url: string;
  isActive: boolean;
};

export function PreviewProfile() {
  const { data } = useCurrentUser();
  const { data: linksData } = useCurrentLinks();
  const user = (data ?? {}) as CurrentUser;

  const name = user.displayName || [user.firstName, user.lastName].filter(Boolean).join(" ") || "Your Name";
  const location = [user.state, user.country].filter(Boolean).join(", ");
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const activeLinks = ((linksData ?? []) as ServerLink[]).filter((link) => link.isActive);
  const visibleLinks = activeLinks.slice(0, MAX_VISIBLE_LINKS);
  const hiddenCount = activeLinks.length - visibleLinks.length;

  return (
    <div className="flex h-full flex-col">
      {/* Avatar */}
      <div className="mx-auto flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-orange-200 bg-orange-50 text-2xl font-black text-orange-500">
        {user.avatar ? <img src={user.avatar} alt={name} className="h-full w-full object-cover" /> : initials}
      </div>

      {/* Identity */}
      <h2 className="mt-3 truncate text-center text-2xl font-black text-slate-900">{name}</h2>

      {user.username && (
        <p className="mt-0.5 truncate text-center text-sm font-semibold text-orange-500">@{user.username}</p>
      )}

      {/* Bio */}
      {user.bio && (
        <p className="mt-3 line-clamp-3 break-words text-center text-sm leading-6 text-slate-500">{user.bio}</p>
      )}

      {/* Location */}
      {location && (
        <div className="mt-3 flex items-center justify-center gap-1.5 text-slate-600">
          <MapPin size={15} className="shrink-0 text-orange-500" />
          <span className="truncate text-sm">{location}</span>
        </div>
      )}

      <div className="my-4 h-px shrink-0 bg-slate-100" />

      {/* Links */}
      {visibleLinks.length > 0 ? (
        <div className="space-y-2.5">
          {visibleLinks.map((link) => (
            <div
              key={link.id}
              className="flex h-11 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700"
            >
              <span className="shrink-0 text-orange-500">{getPreviewIcon(link.url)}</span>
              <span className="truncate">{link.title}</span>
            </div>
          ))}

          {hiddenCount > 0 && (
            <p className="pt-1 text-center text-xs font-medium text-slate-400">
              +{hiddenCount} more {hiddenCount === 1 ? "link" : "links"}
            </p>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-6 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-orange-500">
            <Link2 size={18} />
          </div>
          <h3 className="mt-3 font-bold text-slate-900">No links added yet</h3>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            Add your first link from the dashboard and it will appear here.
          </p>
        </div>
      )}

      {/* Branding */}
      <p className="mt-auto pt-4 text-center text-xs text-slate-400">
        Made with <span className="font-bold text-orange-500">Orbfolio</span>
      </p>
    </div>
  );
}
