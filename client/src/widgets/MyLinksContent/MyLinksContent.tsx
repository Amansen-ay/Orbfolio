import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { FilterButtons, type LinkFilter } from './ui/FilterButtons';
import { SearchBar } from './ui/Searchbar';
import { LinkItemsCard } from './ui/LinksItemsCard';
import { PaginationFooter, PAGE_SIZE_OPTIONS } from './ui/Pagination';
import { LinkFormModal } from '@/features/links/ui/LinkFormModal';
import { useCurrentLinks } from '@/shared/hooks/useCurrentLinks';
import { useUpdateLink } from '@/shared/hooks/useUpdateLink';
import { useDeleteLink } from '@/shared/hooks/useDeleteLink';
import { useReorderLinks } from '@/shared/hooks/useReorderLinks';
import { moveWithin } from '@/shared/ui/SortableList';

type ServerLink = {
    id: string;
    title: string;
    url: string;
    isActive: boolean;
};

export function MyLinksContent() {
    const { data, isLoading } = useCurrentLinks();
    const { mutate: updateLink, isPending: isUpdating, variables: updateVariables } = useUpdateLink();
    const { mutate: deleteLink, isPending: isDeleting, variables: deleteVariables } = useDeleteLink();

    const { mutate: reorderLinks } = useReorderLinks<ServerLink>();

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<LinkFilter>("All");
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingLink, setEditingLink] = useState<ServerLink | null>(null);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState<number>(PAGE_SIZE_OPTIONS[0]);

    const links: ServerLink[] = data ?? [];

    const filteredLinks = useMemo(() => {
        const query = search.trim().toLowerCase();

        return links.filter((link) => {
            const matchesFilter =
                filter === "All" ||
                (filter === "Published" && link.isActive) ||
                (filter === "Hidden" && !link.isActive);

            const matchesSearch =
                query.length === 0 ||
                link.title.toLowerCase().includes(query) ||
                link.url.toLowerCase().includes(query);

            return matchesFilter && matchesSearch;
        });
    }, [links, filter, search]);

    const totalPages = Math.max(1, Math.ceil(filteredLinks.length / pageSize));
    const currentPage = Math.min(page, totalPages);
    const pageLinks = filteredLinks.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const shownFrom = filteredLinks.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const shownTo = Math.min(currentPage * pageSize, filteredLinks.length);

    function handleSearchChange(value: string) {
        setSearch(value);
        setPage(1);
    }

    function handleFilterChange(value: LinkFilter) {
        setFilter(value);
        setPage(1);
    }

    function handlePageSizeChange(value: number) {
        setPageSize(value);
        setPage(1);
    }

    return (
        <>
            <main className="flex flex-col w-full p-5">
                <header className="flex justify-between w-full">
                    <div>
                        <p className="text-2xl font-bold text-zinc-900">
                            My Links
                        </p>
                        <p className="text-sm text-zinc-700">Manage every destination on your page.</p>
                    </div>

                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="
            flex
            items-center
            gap-2
            rounded-md
            bg-orange-500
            h-10
            px-3
            py-1
            font-medium
            text-white
            transition
            hover:bg-orange-600
          "
                    >
                        <Plus size={18} />

                        Add Link
                    </button>
                </header>

                <section className="flex justify-between mt-5">
                    <SearchBar value={search} onChange={handleSearchChange} />
                    <FilterButtons active={filter} onChange={handleFilterChange} />
                </section>
                <section>
                    <LinkItemsCard
                        links={pageLinks}
                        hasAnyLinks={links.length > 0}
                        isLoading={isLoading}
                        onToggle={(link) => updateLink({ id: link.id, isActive: !link.isActive })}
                        onEdit={(link) => setEditingLink(link)}
                        onDelete={(link) => {
                            if (window.confirm(`Delete "${link.title}"?`)) {
                                deleteLink(link.id);
                            }
                        }}
                        togglingId={isUpdating ? updateVariables?.id : undefined}
                        deletingId={isDeleting ? deleteVariables : undefined}
                        onMove={(activeId, overId) =>
                            reorderLinks(moveWithin(links, pageLinks.map((link) => link.id), activeId, overId))
                        }
                    />
                </section>
                {filteredLinks.length > 0 && (
                    <section>
                        <PaginationFooter
                            page={currentPage}
                            totalPages={totalPages}
                            pageSize={pageSize}
                            total={filteredLinks.length}
                            shownFrom={shownFrom}
                            shownTo={shownTo}
                            onPageChange={setPage}
                            onPageSizeChange={handlePageSizeChange}
                        />
                    </section>
                )}
            </main>

            {isAddModalOpen && (
                <LinkFormModal onClose={() => setIsAddModalOpen(false)} />
            )}

            {editingLink && (
                <LinkFormModal
                    link={editingLink}
                    onClose={() => setEditingLink(null)}
                />
            )}
        </>
    )
}
