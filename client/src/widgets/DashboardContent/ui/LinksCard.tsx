import { useState } from "react";
import { Plus, Link2 } from "lucide-react";
import { LinkItem } from "./LinkItem";
import { LinkFormModal } from "@/features/links/ui/LinkFormModal";
import { getLinkIcon } from "./linkIcon";
import { useCurrentLinks } from '@/shared/hooks/useCurrentLinks';
import { useUpdateLink } from '@/shared/hooks/useUpdateLink';
import { useDeleteLink } from '@/shared/hooks/useDeleteLink';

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

      <div className="mt-6 flex flex-col gap-3">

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
          links.map((link) => (
            <LinkItem
              key={link.id}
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
            />
          ))
        )}

      </div>

      {/* Footer */}

      {links.length > 0 && (
        <button
          className="
            mt-4
            w-full
            text-center
            font-semibold
            text-orange-500
            transition
            hover:text-orange-600
          "
        >
          View All Links →
        </button>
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