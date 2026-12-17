import { useMemo, useState } from "react";
import { problemSentence } from "@/shared/api/requestProblem";
import { useQuery } from "@tanstack/react-query";
import { Link2, Plus, SearchX } from "lucide-react";
import { LinksToolbar } from "./ui/LinksToolbar";
import { LinkRow } from "./ui/LinkRow";
import { LinksPagination } from "./ui/LinksPagination";
import { LinkRowsSkeleton } from "./ui/MyLinksSkeleton";
import { LINK_COLUMNS, LINK_FILTERS, PAGE_SIZE_OPTIONS, matchesFilter, type LinkFilter, type ServerLink } from "./model/linkList";
import { LinkFormModal } from "@/features/links/ui/LinkFormModal";
import { useCurrentLinks } from "@/shared/hooks/useCurrentLinks";
import { useUpdateLink } from "@/shared/hooks/useUpdateLink";
import { useDeleteLink } from "@/shared/hooks/useDeleteLink";
import { useReorderLinks } from "@/shared/hooks/useReorderLinks";
import { SortableItem, SortableList, moveWithin } from "@/shared/ui/SortableList";
import { ConfirmDialog } from "@/shared/ui/ConfirmDialog";
import { getMyAnalytics } from "@/shared/api/analytics";

const EMPTY: ServerLink[] = [];

export function MyLinksContent() {
  const { data, isLoading, isError, error } = useCurrentLinks();
  const { mutate: updateLink, isPending: isUpdating, variables: updateVariables } = useUpdateLink();
  const { mutate: deleteLink, isPending: isDeleting, variables: deleteVariables } = useDeleteLink();
  const { mutate: reorderLinks } = useReorderLinks<ServerLink>();
  // Clicks per link over the last 30 days, from the same report as the Analytics page.
  const { data: analytics } = useQuery({ queryKey: ["analytics", 30], queryFn: () => getMyAnalytics(30) });

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<LinkFilter>("All");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<ServerLink | null>(null);
  const [deletingLink, setDeletingLink] = useState<ServerLink | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(PAGE_SIZE_OPTIONS[0]);

  const links: ServerLink[] = (data as ServerLink[] | undefined) ?? EMPTY;

  const counts = useMemo(
    () => Object.fromEntries(LINK_FILTERS.map((item) => [item, links.filter((link) => matchesFilter(link, item)).length])) as Record<LinkFilter, number>,
    [links]
  );

  const filteredLinks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return links.filter(
      (link) => matchesFilter(link, filter) && (!query || link.title.toLowerCase().includes(query) || link.url.toLowerCase().includes(query))
    );
  }, [links, filter, search]);

  const clicksById = useMemo(() => new Map(analytics?.links.map((link) => [link.id, link.clicks])), [analytics]);

  const totalPages = Math.max(1, Math.ceil(filteredLinks.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageLinks = filteredLinks.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const shownFrom = filteredLinks.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const shownTo = Math.min(currentPage * pageSize, filteredLinks.length);

  return (
    <>
      <main className="w-full p-6">
        <div className="stagger-in mx-auto flex max-w-[1280px] flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Links</h1>
              <p className="mt-1 text-sm text-zinc-500">Everything visitors can open from your page. Drag to change the order.</p>
            </div>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-orange-500 px-3.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-orange-600"
            >
              <Plus size={15} aria-hidden />
              Add link
            </button>
          </div>

          <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <LinksToolbar
              search={search}
              onSearchChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              filter={filter}
              onFilterChange={(value) => {
                setFilter(value);
                setPage(1);
              }}
              counts={counts}
            />

            {/* Column headings */}
            <div className={`${LINK_COLUMNS} border-b border-zinc-100 bg-zinc-50/60 px-4 py-2 text-xs font-medium text-zinc-500`}>
              <span aria-hidden />
              <span>Link</span>
              <span className="hidden text-right md:block">Clicks · 30d</span>
              <span className="hidden md:block">Status</span>
              <span className="text-right">
                <span className="sr-only">Actions</span>
              </span>
            </div>

            {isLoading ? (
              <LinkRowsSkeleton />
            ) : isError ? (
              <p className="px-4 py-14 text-center text-sm text-zinc-500">Couldn't load your links. {problemSentence(error)}</p>
            ) : links.length === 0 ? (
              <div className="flex flex-col items-center px-4 py-16 text-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500">
                  <Link2 size={18} aria-hidden />
                </span>
                <p className="mt-3 text-sm font-medium text-zinc-900">No links yet</p>
                <p className="mt-1 max-w-xs text-sm text-zinc-500">Add your website, socials or latest work. They'll show up as buttons on your page.</p>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(true)}
                  className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 text-sm font-medium text-zinc-700 shadow-sm transition-colors hover:bg-zinc-50"
                >
                  <Plus size={15} aria-hidden />
                  Add your first link
                </button>
              </div>
            ) : filteredLinks.length === 0 ? (
              <div className="flex flex-col items-center px-4 py-16 text-center">
                <SearchX size={22} className="text-zinc-400" aria-hidden />
                <p className="mt-3 text-sm font-medium text-zinc-900">No matching links</p>
                <p className="mt-1 text-sm text-zinc-500">Try a different search or filter.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setFilter("All");
                  }}
                  className="mt-4 text-sm font-medium text-orange-600 hover:text-orange-700"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <>
                <SortableList
                  ids={pageLinks.map((link) => link.id)}
                  onMove={(activeId, overId) => reorderLinks(moveWithin(links, pageLinks.map((link) => link.id), activeId, overId))}
                  className="flex flex-col divide-y divide-zinc-100"
                >
                  {pageLinks.map((link) => (
                    <SortableItem key={link.id} id={link.id}>
                      {({ handleProps, isDragging }) => (
                        <LinkRow
                          link={link}
                          clicks={analytics ? (clicksById.get(link.id) ?? 0) : undefined}
                          onToggle={() => updateLink({ id: link.id, isActive: !link.isActive })}
                          onEdit={() => setEditingLink(link)}
                          onDelete={() => setDeletingLink(link)}
                          isToggling={isUpdating && updateVariables?.id === link.id}
                          isDeleting={isDeleting && deleteVariables === link.id}
                          dragHandleProps={handleProps}
                          isDragging={isDragging}
                          canDrag
                        />
                      )}
                    </SortableItem>
                  ))}
                </SortableList>
                <LinksPagination
                  page={currentPage}
                  totalPages={totalPages}
                  pageSize={pageSize}
                  total={filteredLinks.length}
                  shownFrom={shownFrom}
                  shownTo={shownTo}
                  onPageChange={setPage}
                  onPageSizeChange={(value) => {
                    setPageSize(value);
                    setPage(1);
                  }}
                />
              </>
            )}
          </section>
        </div>
      </main>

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
    </>
  );
}
