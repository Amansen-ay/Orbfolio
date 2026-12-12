import { Link2 } from "lucide-react";
import { LinkItem } from './LinkItem';
import { getLinkVisual } from './linkVisual';

type ServerLink = {
  id: string;
  title: string;
  url: string;
  isActive: boolean;
};

type LinkItemsCardProps = {
  links: ServerLink[];
  hasAnyLinks: boolean;
  isLoading: boolean;
  onToggle: (link: ServerLink) => void;
  onEdit: (link: ServerLink) => void;
  onDelete: (link: ServerLink) => void;
  togglingId?: string;
  deletingId?: string;
};

export function LinkItemsCard({ links, hasAnyLinks, isLoading, onToggle, onEdit, onDelete, togglingId, deletingId }: LinkItemsCardProps) {
  if (isLoading) {
    return (
      <p className="py-10 text-center text-sm text-zinc-500">
        Loading links...
      </p>
    );
  }

  if (links.length === 0) {
    return (
      <div
        className="
          mt-3
          flex
          flex-col
          items-center
          gap-2
          rounded-2xl
          border
          border-dashed
          border-zinc-200
          bg-white
          px-4
          py-14
          text-center
        "
      >
        <Link2 className="text-zinc-300" size={28} />

        <p className="font-medium text-zinc-600">
          {hasAnyLinks ? "No links match your search" : "No links yet"}
        </p>

        <p className="text-sm text-zinc-400">
          {hasAnyLinks
            ? "Try a different search term or filter."
            : "Add your first link to start building your page."}
        </p>
      </div>
    );
  }

  return (
    <main>
      <div>
        {links.map((link) => {
          const { icon, background } = getLinkVisual(link.url);

          return (
            <LinkItem
              key={link.id}
              id={link.id}
              title={link.title}
              url={link.url}
              clicks={0}
              enabled={link.isActive}
              icon={icon}
              background={background}
              onToggle={() => onToggle(link)}
              onEdit={() => onEdit(link)}
              onDelete={() => onDelete(link)}
              isToggling={togglingId === link.id}
              isDeleting={deletingId === link.id}
            />
          );
        })}
      </div>
    </main>
  )
}
