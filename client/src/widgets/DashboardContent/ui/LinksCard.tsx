import { useState } from "react";
import { Link } from "react-router-dom";
import { Link2, Plus } from "lucide-react";
import { LinkItem } from "./LinkItem";
import { Panel } from "./Panel";
import { buttonPrimary, buttonSecondary } from "./buttonStyles";
import { getPreviewIcon } from "./previewIcon";
import { LinkFormModal } from "@/features/links/ui/LinkFormModal";
import { useCurrentLinks } from "@/shared/hooks/useCurrentLinks";
import { problemSentence } from "@/shared/api/requestProblem";
import { useUpdateLink } from "@/shared/hooks/useUpdateLink";
import { useDeleteLink } from "@/shared/hooks/useDeleteLink";
import { useReorderLinks } from "@/shared/hooks/useReorderLinks";
import { SortableItem, SortableList, moveWithin } from "@/shared/ui/SortableList";
import { ConfirmDialog } from "@/shared/ui/ConfirmDialog";

type ServerLink = {
  id: string;
  title: string;
  url: string;
  isActive: boolean;
};

/** The dashboard shows the first few links; My Links has the full list with search and filters. */
const SHOWN = 6;

export function LinksCard() {
  const { data, isLoading, isError, error } = useCurrentLinks();
  const { mutate: updateLink, isPending: isUpdating, variables: updateVariables } = useUpdateLink();
  const { mutate: deleteLink, isPending: isDeleting, variables: deleteVariables } = useDeleteLink();
  const { mutate: reorderLinks } = useReorderLinks<ServerLink>();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<ServerLink | null>(null);
  const [deletingLink, setDeletingLink] = useState<ServerLink | null>(null);

  const links: ServerLink[] = data ?? [];
  const shown = links.slice(0, SHOWN);
  const live = links.filter((link) => link.isActive).length;

  return (
    <Panel
      title="Links"
      description={links.length ? `${live} of ${links.length} shown on your page · drag to reorder` : "The buttons visitors see on your page"}
      action={
        <>
          {links.length > 0 && (
            <Link to="/mylinks" className={`${buttonSecondary} hidden sm:inline-flex`}>
              Manage
            </Link>
          )}
          <button type="button" onClick={() => setIsAddModalOpen(true)} className={buttonPrimary}>
            <Plus size={15} aria-hidden />
            Add link
          </button>
        </>
      }
      flush
    >
      {isLoading ? (
        <ul className="divide-y divide-zinc-100" aria-label="Loading links">
          {[0, 1, 2].map((key) => (
            <li key={key} className="flex items-center gap-3 px-5 py-3">
              <span className="h-8 w-8 animate-pulse rounded-lg bg-zinc-100" />
              <span className="flex-1 space-y-1.5">
                <span className="block h-3 w-32 animate-pulse rounded bg-zinc-100" />
                <span className="block h-2.5 w-48 animate-pulse rounded bg-zinc-100" />
              </span>
            </li>
          ))}
        </ul>
      ) : isError ? (
        <p className="px-5 py-10 text-center text-sm text-zinc-500">Couldn't load your links. {problemSentence(error)}</p>
      ) : links.length === 0 ? (
        <div className="flex flex-col items-center px-5 py-12 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500">
            <Link2 size={18} aria-hidden />
          </span>
          <p className="mt-3 text-sm font-medium text-zinc-900">No links yet</p>
          <p className="mt-1 max-w-xs text-sm text-zinc-500">Add your website, socials or anything you want people to find.</p>
          <button type="button" onClick={() => setIsAddModalOpen(true)} className={`${buttonSecondary} mt-4`}>
            <Plus size={15} aria-hidden />
            Add your first link
          </button>
        </div>
      ) : (
        <>
          <SortableList
            ids={shown.map((link) => link.id)}
            onMove={(activeId, overId) => reorderLinks(moveWithin(links, shown.map((link) => link.id), activeId, overId))}
            className="flex flex-col divide-y divide-zinc-100 px-2 py-1"
          >
            {shown.map((link) => (
              <SortableItem key={link.id} id={link.id}>
                {({ handleProps, isDragging }) => (
                  <LinkItem
                    link={{
                      id: link.id,
                      title: link.title,
                      url: link.url,
                      icon: getPreviewIcon(link.url),
                      enabled: link.isActive,
                    }}
                    onToggle={() => updateLink({ id: link.id, isActive: !link.isActive })}
                    onEdit={() => setEditingLink(link)}
                    onDelete={() => setDeletingLink(link)}
                    isToggling={isUpdating && updateVariables?.id === link.id}
                    isDeleting={isDeleting && deleteVariables === link.id}
                    dragHandleProps={handleProps}
                    isDragging={isDragging}
                  />
                )}
              </SortableItem>
            ))}
          </SortableList>
          {links.length > SHOWN && (
            <Link
              to="/mylinks"
              className="block border-t border-zinc-100 px-5 py-3 text-center text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900"
            >
              View all {links.length} links
            </Link>
          )}
        </>
      )}

      {isAddModalOpen && <LinkFormModal onClose={() => setIsAddModalOpen(false)} />}
      {editingLink && <LinkFormModal link={editingLink} onClose={() => setEditingLink(null)} />}

      <ConfirmDialog
        open={deletingLink !== null}
        tone="danger"
        title="Delete this link?"
        description={deletingLink ? `"${deletingLink.title}" will be removed from your page. This can't be undone.` : undefined}
        confirmLabel="Delete link"
        onConfirm={() => {
          if (deletingLink) deleteLink(deletingLink.id);
          setDeletingLink(null);
        }}
        onCancel={() => setDeletingLink(null)}
      />
    </Panel>
  );
}
