import { useState } from "react";
import { Plus, Link2 } from "lucide-react";
import { LinkItem } from "./LinkItem";
import { LinkFormModal } from "@/features/links/ui/LinkFormModal";
import { getLinkIcon } from "./linkIcon";
import { useCurrentLinks } from '@/shared/hooks/useCurrentLinks';
import { useUpdateLink } from '@/shared/hooks/useUpdateLink';
import { useDeleteLink } from '@/shared/hooks/useDeleteLink';
import { useReorderLinks } from '@/shared/hooks/useReorderLinks';
import { SortableItem, SortableList, moveWithin } from '@/shared/ui/SortableList';
import { Link } from 'react-router-dom';

type ServerLink = {
  id: string;
  title: string;
  url: string;
  isActive: boolean;
};

export function LinksCard() {
  const { data, isLoading } = useCurrentLinks();
  const { mutate: updateLink, isPending: isUpdating, variables: updateVariables } = useUpdateLink();
  const { mutate: deleteLink, isPending: isDeleting, variables: deleteVariables } = useDeleteLink();
  const { mutate: reorderLinks } = useReorderLinks<ServerLink>();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<ServerLink | null>(null);
  const links: ServerLink[] = data ?? [];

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
      {/* Header */}

      <div className="flex items-start justify-between">

        <div>

          <h2 className="text-2xl font-bold text-zinc-900">
            Links
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            Manage and organize the links on your page.
          </p>

        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="
            flex
            items-center
            gap-2
            rounded-md
            bg-orange-500
            px-5
            py-3
            font-medium
            text-white
            transition
            hover:bg-orange-600
          "
        >
          <Plus size={18} />

          Add New Link
        </button>

      </div>

      {/* Links */}

      <div className="mt-6">

        {isLoading ? (
          <p className="py-6 text-center text-sm text-zinc-500">
            Loading links...
          </p>
        ) : links.length === 0 ? (
          <div
            className="
              flex
              flex-col
              items-center
              gap-2
              rounded-lg
              border
              border-dashed
              border-zinc-200
              px-4
              py-10
              text-center
            "
          >
            <Link2 className="text-zinc-300" size={28} />

            <p className="font-medium text-zinc-600">
              No links yet
            </p>

            <p className="text-sm text-zinc-400">
              Add your first link to start building your page.
            </p>
          </div>
        ) : (
          <SortableList
            ids={links.map((link) => link.id)}
            onMove={(activeId, overId) =>
              reorderLinks(moveWithin(links, links.map((link) => link.id), activeId, overId))
            }
            className="flex flex-col gap-3"
          >
          {links.map((link) => (
            <SortableItem key={link.id} id={link.id}>
            {({ handleProps, isDragging }) => (
            <LinkItem
              link={{
                id: link.id,
                title: link.title,
                url: link.url,
                icon: getLinkIcon(link.url),
                enabled: link.isActive,
              }}
              onToggle={() => updateLink({ id: link.id, isActive: !link.isActive })}
              onEdit={() => setEditingLink(link)}
              onDelete={() => {
                if (window.confirm(`Delete "${link.title}"?`)) {
                  deleteLink(link.id);
                }
              }}
              isToggling={isUpdating && updateVariables?.id === link.id}
              isDeleting={isDeleting && deleteVariables === link.id}
              dragHandleProps={handleProps}
              isDragging={isDragging}
            />
            )}
            </SortableItem>
          ))}
          </SortableList>
        )}

      </div>

      {/* Footer */}

      {links.length > 0 && (
        <Link
          to="/mylinks"
          className="
            mt-4
            block
            w-full
            text-center
            font-semibold
            text-orange-500
            transition
            hover:text-orange-600
          "
        >
          View All Links →
        </Link>
      )}

      {isAddModalOpen && (
        <LinkFormModal onClose={() => setIsAddModalOpen(false)} />
      )}

      {editingLink && (
        <LinkFormModal
          link={editingLink}
          onClose={() => setEditingLink(null)}
        />
      )}

    </section>
  );
}