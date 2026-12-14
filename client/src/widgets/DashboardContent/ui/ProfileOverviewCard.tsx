import {
  Globe,
  Copy,
  Check,
  ExternalLink,
  Lock,
} from "lucide-react";
import { useState } from "react";
import {useCurrentUser} from '@/shared/hooks/useCurrentUser';
import { displayProfileUrl, publicProfileUrl } from '@/shared/config/site';
import { VisibilityMenu } from './VisibilityMenu';

export function ProfileOverviewCard() {
  const { data } = useCurrentUser();
  const [copied, setCopied] = useState(false);

  const username: string | undefined = data?.username;
  // Older accounts have no setting yet: they count as public.
  const isPublic: boolean = data?.isPublic !== false;
  const profileUrl = username ? publicProfileUrl(username) : undefined;

  async function copyLink() {
    if (!profileUrl) return;
    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked; the link is still visible to copy by hand.
    }
  }


  return (
    <section
      className="
        rounded-lg
        border
        border-zinc-200
        bg-white
        p-5
        shadow-sm
      "
    >
      {/* Top */}

      <div className="flex items-start justify-between">

        {/* Left */}

        <div>

          <h2 className="text-2xl font-bold text-zinc-900">
            Your Profile
          </h2>

          <div className="mt-3 flex items-center gap-3">

            <Globe
              size={18}
              className="text-orange-500"
            />

            {profileUrl ? (
              <a
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-md font-semibold text-orange-500 hover:underline"
              >
                {displayProfileUrl(username!)}
              </a>
            ) : (
              <span className="text-md font-semibold text-zinc-400">No username yet</span>
            )}

            <button
              type="button"
              onClick={copyLink}
              disabled={!profileUrl}
              aria-label="Copy profile link"
              title={copied ? "Copied!" : "Copy link"}
              className="
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-xl
                border
                border-zinc-200
                transition
                hover:border-orange-300
                hover:bg-orange-50
              "
            >
              {copied ? <Check size={17} className="text-green-600" /> : <Copy size={17} />}
            </button>

          </div>

        </div>

        {/* Right */}

        <div className="flex items-center gap-3">

          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={!profileUrl}
            className="
              flex
              items-center
              gap-2
              rounded-md
              border
              h-10
              border-orange-500
              px-3
              py-3
              font-medium
              text-orange-500
              transition
              hover:bg-orange-500
              hover:text-white
            "
          >
            View My Page

            <ExternalLink size={17} />
          </a>

          <VisibilityMenu isPublic={isPublic} />

        </div>

      </div>

      {/* Bottom: visibility status */}

      <div className="mt-3 flex items-center gap-3">
        {isPublic ? (
          <div className="flex items-center gap-2 rounded-full bg-green-100 px-3 py-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-green-500" />
            <span className="text-sm font-medium text-green-700">Live</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-1.5">
            <Lock size={13} className="text-zinc-500" />
            <span className="text-sm font-medium text-zinc-600">Private</span>
          </div>
        )}

        <p className="text-sm text-zinc-500">
          {isPublic ? "Your page is live and accessible." : "Your page is hidden. Visitors see a private notice."}
        </p>
      </div>

    </section>
  );
}