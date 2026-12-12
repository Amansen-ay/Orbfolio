import { FaGithub, FaGlobe, FaInstagram, FaLinkedinIn, FaTwitter } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { MapPin } from "lucide-react";
import { useCurrentUser } from "@/shared/hooks/useCurrentUser";
import { usePreviewDraft } from "../model/previewContext";

const SAMPLE_LINKS = [
  { title: "My Portfolio", icon: <FaGlobe /> },
  { title: "GitHub", icon: <FaGithub /> },
  { title: "Contact Me", icon: <MdEmail /> },
];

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

/** Pick the first non-empty value: what's being typed now, then what's already saved. */
function firstFilled(...values: (string | undefined)[]) {
  return values.find((value) => value && value.trim())?.trim();
}

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function OnboardingPhonePreview() {
  const draft = usePreviewDraft();
  const { data } = useCurrentUser();
  const user = (data ?? {}) as CurrentUser;

  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ");
  const name = firstFilled(draft.displayName, user.displayName, fullName);
  const username = firstFilled(draft.username, user.username);
  const bio = firstFilled(draft.bio, user.bio);
  const avatar = firstFilled(draft.avatar, user.avatar);
  const savedLocation = [user.state, user.country].filter(Boolean).join(", ");
  const location = firstFilled(draft.location, savedLocation);

  return (
    <div className="flex h-full flex-col px-6 pt-10">
      {/* Avatar */}
      <div className="mx-auto flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-[3px] border-orange-300 bg-orange-50 shadow-sm">
        {avatar ? (
          <img src={avatar} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="text-lg font-bold text-orange-500">{name ? initialsOf(name) : "?"}</span>
        )}
      </div>

      {/* Name */}
      <h2
        className={`mt-3 truncate text-center text-2xl font-bold ${name ? "text-slate-900" : "text-slate-300"}`}
      >
        {name ?? "Your Name"}
      </h2>

      {/* Username */}
      <p className={`truncate text-center text-sm font-medium ${username ? "text-orange-500" : "text-slate-300"}`}>
        @{username ?? "username"}
      </p>

      {/* Bio */}
      <p
        className={`mt-2 line-clamp-3 break-words text-center text-sm leading-6 ${bio ? "text-slate-500" : "text-slate-300"}`}
      >
        {bio ?? "Your bio will appear here."}
      </p>

      {/* Location */}
      {location && (
        <p className="mt-1 flex items-center justify-center gap-1 truncate text-xs text-slate-500">
          <MapPin size={12} className="shrink-0 text-orange-500" />
          {location}
        </p>
      )}

      {/* Social Icons */}
      <div className="mt-4 flex justify-center gap-5 text-lg text-slate-700">
        <FaTwitter />
        <FaGithub />
        <FaLinkedinIn />
        <FaInstagram />
      </div>

      <div className="my-3 h-px bg-slate-200" />

      {/* Links: added later from the dashboard, so these stay as examples */}
      <div className="space-y-3">
        {SAMPLE_LINKS.map((link) => (
          <div
            key={link.title}
            className="flex h-10 w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-4"
          >
            <span className="text-slate-700">{link.icon}</span>
            <span className="text-sm font-medium text-slate-700">{link.title}</span>
          </div>
        ))}
      </div>

      <div className="mt-auto pb-6">
        <p className="mt-4 text-center text-xs text-slate-500">
          Made with <span className="font-semibold text-orange-500">Orbfolio</span>
        </p>
      </div>
    </div>
  );
}
