import {
  Monitor,
  Smartphone,
  MapPin,
  Palette,
  Globe,
  Link2,
} from "lucide-react";

import { useNavigate } from 'react-router-dom';
import { useCurrentUser } from '@/shared/hooks/useCurrentUser';
import { useCurrentLinks } from '@/shared/hooks/useCurrentLinks';
import { getPreviewIcon } from './previewIcon';

type ServerLink = {
  id: string;
  title: string;
  url: string;
  isActive: boolean;
};

export function LivePreviewCard() {
  const navigate = useNavigate();
  const { data } = useCurrentUser();
  const { data: linksData } = useCurrentLinks();
  const activeLinks: ServerLink[] = (linksData ?? []).filter((link: ServerLink) => link.isActive);

  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
      {/* Header */}

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-zinc-900">
          Live Preview
        </h2>

        <div className="flex gap-2">
          <button className="flex h-8 w-8 items-center justify-center rounded-lg border border-orange-300 bg-orange-50 text-orange-500">
            <Monitor size={15} />
          </button>

          <button className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 hover:bg-zinc-100">
            <Smartphone size={15} />
          </button>
        </div>
      </div>

      {/* Phone */}

      <div className="mt-5 flex justify-center">
        <div
          className="
            aspect-[9/19]
            w-[240px]
            rounded-[38px]
            border-[5px]
            border-zinc-900
            bg-white
            px-5
            py-4
            shadow-lg
          "
        >
          {/* Logo */}

          <div className="mb-3 flex justify-center">
            <div className="h-4 w-4 rounded-full border-[3px] border-orange-500" />
          </div>

          {/* Avatar */}

          <img
            src={data?.avatar}
            alt=""
            className="mx-auto h-16 w-16 rounded-full border-2 border-orange-500 object-cover"
          />

          {/* Name */}

          <h2 className="mt-3 text-center text-xl font-bold text-zinc-900">
            {data?.displayName}
          </h2>

          <p className="mt-1 text-center text-sm font-medium text-orange-500">
            @{data?.username}
          </p>

          {/* Bio */}

          <p className="mx-auto mt-4 max-w-[180px] text-center text-xs leading-5 text-zinc-500">
            {data?.bio}
          </p>

          {/* Location */}

          <div className="mt-4 flex items-center justify-center gap-1 text-xs text-zinc-500">
            <MapPin size={13} className="text-orange-500" />
            {data?.state}, {data?.country}
          </div>

          {/* Links */}

          <div className="mt-5 flex flex-col gap-2">
            <button className="flex h-10 items-center justify-center gap-2 rounded-xl bg-orange-500 text-sm font-semibold text-white transition hover:bg-orange-600">
              <Globe size={15} />
              Portfolio
            </button>

            {activeLinks.length === 0 ? (
              <div className="flex flex-col items-center gap-1 rounded-xl border border-dashed border-zinc-200 px-3 py-6 text-center">
                <Link2 size={18} className="text-zinc-300" />
                <p className="text-xs text-zinc-400">
                  Your links will appear here
                </p>
              </div>
            ) : (
              activeLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="
                    flex
                    h-10
                    items-center
                    gap-3
                    rounded-xl
                    border
                    border-orange-200
                    px-4
                    text-sm
                    font-medium
                    text-zinc-700
                    transition
                    hover:bg-orange-50
                  "
                >
                  <span className="text-zinc-700">{getPreviewIcon(link.url)}</span>

                  <span className="flex-1 truncate text-center pr-4">
                    {link.title}
                  </span>
                </a>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Footer */}

      <button
        onClick={() => navigate('/appearance')}
        className="
          mt-6
          flex
          h-11
          w-full
          items-center
          justify-center
          gap-2
          rounded-xl
          border
          border-orange-300
          text-sm
          font-semibold
          text-orange-500
          transition
          hover:bg-orange-50
        "
      >
        <Palette size={16} />
        Customize Appearance
      </button>
    </section>
  );
}