import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Check, ChevronLeft, Heading, Info, LayoutGrid, Loader2, Sparkles, X } from "lucide-react";
import { MAX_BLOCKS, addBlock, previewUrl, type Block, type BlockType, type PublicBlock } from "@/shared/api/blocks";
import type { PublicLink, PublicProfile } from "@/shared/api/publicProfile";
import type { SavedAppearance } from "@/shared/api/user";
import { errorMessage } from "@/shared/api/errorMessage";
import { useArrangeBlocks, useBlocks, useDeleteBlock, useUpdateBlock } from "@/shared/hooks/useBlocks";
import { useCurrentLinks } from "@/shared/hooks/useCurrentLinks";
import { useCurrentUser } from "@/shared/hooks/useCurrentUser";
import { useDeleteLink } from "@/shared/hooks/useDeleteLink";
import { useUpdateLink } from "@/shared/hooks/useUpdateLink";
import { SortableItem, SortableList } from "@/shared/ui/SortableList";
import { ConfirmDialog } from "@/shared/ui/ConfirmDialog";
import { LoadError } from "@/shared/ui/LoadError";
import { LinkFormModal } from "@/features/links/ui/LinkFormModal";
import type { ServerLink } from "@/widgets/MyLinksContent/model/linkList";
import { AddBlockMenu } from "@/widgets/ContentBlocksContent/ui/AddBlockMenu";
import { BlockEditorModal } from "@/widgets/ContentBlocksContent/ui/BlockEditorModal";
import { blockName, blockTypeInfo } from "@/widgets/ContentBlocksContent/model/blockTypes";
import type { SectionChoice } from "@/widgets/ContentBlocksContent/model/sectionChoice";
import { getPreviewIcon } from "@/widgets/DashboardContent/ui/previewIcon";
import { buildLayout, inOrder, linkOrder, moveBy, moveTo, placeInSection, sectionOf, toArrangement, type LayoutItem } from "./model/layout";
import { BlockLayoutRow, LinkLayoutRow } from "./ui/LayoutRows";
import { LinkStyleModal } from "./ui/LinkStyleModal";
import { LivePreview, type RenderPreview } from "./ui/LivePreview";
import { LayoutSkeleton } from "./ui/LayoutSkeleton";

type Editing =
  | { kind: "block"; type: BlockType; block?: Block }
  | { kind: "link"; link?: ServerLink }
  | { kind: "style"; link: ServerLink }
  | null;

/** "Add a 'Videos' section?" after the first video or photos on a page without sections. */
type HeaderSuggestion = { block: Block; label: string };

/** More featured items than this and the page starts to feel heavy. */
const FEATURED_LIMIT = 2;

function isFeaturedItem(item: LayoutItem) {
  return item.kind === "link" ? item.link.layout === "featured" : item.block.layout === "featured";
}

type Deleting = { kind: "block"; block: Block } | { kind: "link"; link: ServerLink } | null;

type CurrentUser = {
  firstName?: string;
  lastName?: string;
  username?: string;
  displayName?: string;
  bio?: string;
  avatar?: string;
  country?: string;
  state?: string;
  appearance?: SavedAppearance;
};

/**
 * What visitors would get: shown links and blocks only, each block placed after the nearest shown link above it
 * (the same rule the server applies to the public page).
 */
function visitorView(items: LayoutItem[]): { links: PublicLink[]; blocks: PublicBlock[] } {
  const links: PublicLink[] = [];
  const blocks: PublicBlock[] = [];
  const lastShownLink = items.findLastIndex((item) => item.kind === "link" && item.link.isActive);
  let previousShown: string | null = null;
  items.forEach((item, index) => {
    if (item.kind === "link") {
      if (!item.link.isActive) return;
      previousShown = item.link.id;
      const { id, title, url, layout, thumbnail, size, highlight } = item.link;
      links.push({
        id,
        title,
        url,
        layout: layout ?? "classic",
        ...(thumbnail && { thumbnail }),
        ...(size && { size }),
        ...(highlight && { highlight: true }),
      });
      return;
    }
    if (!item.block.isActive) return;
    const placement =
      index > lastShownLink ? { placement: "bottom" as const }
      : previousShown ? { placement: "afterLink" as const, afterLinkId: previousShown }
      : { placement: "top" as const };
    blocks.push({ ...item.block, ...placement } as PublicBlock);
  });
  return { links, blocks };
}

/**
 * The page editor (Appearance → Content → Page editor): links and blocks in one list. Drag or nudge anything,
 * switch items on and off, feature links, size tiles for grid templates, with the real template beside it.
 * Every change saves right away.
 */
export function PageLayoutContent({ renderPreview }: { renderPreview: RenderPreview }) {
  const queryClient = useQueryClient();
  const blocksQuery = useBlocks();
  const linksQuery = useCurrentLinks();
  const { data: userData } = useCurrentUser();
  const user = userData as CurrentUser | undefined;
  const arrange = useArrangeBlocks();
  const updateBlock = useUpdateBlock();
  const updateLink = useUpdateLink();
  const deleteBlock = useDeleteBlock();
  const deleteLink = useDeleteLink();

  const [pendingOrder, setPendingOrder] = useState<string[] | null>(null);
  const [editing, setEditing] = useState<Editing>(null);
  const [deleting, setDeleting] = useState<Deleting>(null);
  const [suggestion, setSuggestion] = useState<HeaderSuggestion | null>(null);
  const [addingHeader, setAddingHeader] = useState(false);
  const [featuring, setFeaturing] = useState(false);

  const links = useMemo(() => (linksQuery.data ?? []) as ServerLink[], [linksQuery.data]);
  const blocks = useMemo(() => blocksQuery.data ?? [], [blocksQuery.data]);
  const items = useMemo(() => inOrder(buildLayout(links, blocks), pendingOrder), [links, blocks, pendingOrder]);

  const featuredCount = items.filter((item) => isFeaturedItem(item) && (item.kind === "link" ? item.link.isActive : item.block.isActive)).length;
  const hasVideo = blocks.some((block) => block.type === "video");

  // Sections: which section each item is in, for the editor list and the section dialog.
  const owners = useMemo(() => sectionOf(items), [items]);
  const sectionNames = useMemo(
    () => new Map(items.flatMap((item) => (item.kind === "block" && item.block.type === "header" ? [[item.key, item.block.data.text] as const] : []))),
    [items]
  );

  /** The page's links and non-section blocks, for a section's "What goes in this section" checklist. */
  function sectionChoices(sectionKey?: string): SectionChoice[] {
    return items.flatMap((item): SectionChoice[] => {
      if (item.kind === "block" && item.block.type === "header") return [];
      const owner = owners.get(item.key);
      const currentSection = owner && owner !== sectionKey ? sectionNames.get(owner) : undefined;
      if (item.kind === "link") {
        return [{ key: item.key, name: item.link.title, kind: "Link", icon: getPreviewIcon(item.link.url), currentSection }];
      }
      const info = blockTypeInfo(item.block.type);
      const Icon = info.icon;
      return [{ key: item.key, name: blockName(item.block), kind: info.label, icon: <Icon aria-hidden />, currentSection }];
    });
  }

  /** After a section is saved: its ticked items move under it, in one reorder. */
  function placeSection(section: Block, keys: string[]) {
    const key = `block:${section.id}`;
    const sectionItem: LayoutItem = items.find((item) => item.key === key) ?? { key, kind: "block", block: section };
    const next = placeInSection(items, sectionItem, keys);
    if (next.map((item) => item.key).join() !== items.map((item) => item.key).join()) reorder(next);
  }

  /** With nothing featured, the tip offers the first shown video, or else the first shown link. */
  const featureCandidate =
    featuredCount > 0
      ? undefined
      : (items.find((item) => item.kind === "block" && item.block.type === "video" && item.block.isActive) ??
        items.find((item) => item.kind === "link" && item.link.isActive));

  /** One click: a video becomes the big 16:9 card; a link becomes a big card with its page's own picture. */
  async function featureItem(item: LayoutItem) {
    if (item.kind === "block") {
      updateBlock.mutate({ id: item.block.id, input: { layout: "featured" } });
      return;
    }
    setFeaturing(true);
    try {
      let thumbnail = item.link.thumbnail;
      if (!thumbnail) thumbnail = await previewUrl(item.link.url).then((found) => found.thumbnail, () => undefined);
      await updateLink.mutateAsync({ id: item.link.id, layout: "featured", ...(thumbnail && { thumbnail }) });
    } catch {
      // updateLink.error shows the problem above the list.
    } finally {
      setFeaturing(false);
    }
  }

  /** After the first video or photos on a page with no headers, offer a section header for it. */
  function suggestHeader(added: Block) {
    if (added.type !== "video" && added.type !== "gallery") return;
    const hasHeader = blocks.some((block) => block.type === "header");
    const hasSameType = blocks.some((block) => block.type === added.type && block.id !== added.id);
    if (hasHeader || hasSameType) return;
    setSuggestion({ block: added, label: added.type === "video" ? "Videos" : "Photos" });
  }

  /** Adds the suggested header and moves it right above the block it introduces. */
  async function addSuggestedHeader() {
    if (!suggestion) return;
    const { block: target, label } = suggestion;
    setAddingHeader(true);
    try {
      const header = await addBlock("header", {
        text: label,
        placement: target.placement ?? "bottom",
        ...(target.placement === "afterLink" && target.afterLinkId && { afterLinkId: target.afterLinkId }),
      });
      const headerItem: LayoutItem = { key: `block:${header.id}`, kind: "block", block: header };
      const at = items.findIndex((item) => item.key === `block:${target.id}`);
      const next = at === -1 ? [...items, headerItem] : [...items.slice(0, at), headerItem, ...items.slice(at)];
      setSuggestion(null);
      reorder(next);
    } finally {
      setAddingHeader(false);
    }
  }

  const isGrid = user?.appearance?.template === "bento" || user?.appearance?.desktopTemplate === "bento";
  const saving = arrange.isPending || updateBlock.isPending || updateLink.isPending;
  const actionError = arrange.error ?? updateLink.error ?? deleteLink.error ?? deleteBlock.error;

  const previewProfile: PublicProfile = useMemo(
    () => ({
      firstName: user?.firstName ?? "",
      lastName: user?.lastName ?? "",
      username: user?.username,
      displayName: user?.displayName,
      bio: user?.bio,
      avatar: user?.avatar,
      country: user?.country,
      state: user?.state,
      appearance: user?.appearance,
      ...visitorView(items),
    }),
    [user, items]
  );

  /** Saves a new order right away; the list shows it immediately and snaps back if the save fails. */
  function reorder(next: LayoutItem[]) {
    setPendingOrder(next.map((item) => item.key));
    arrange.mutate(
      { items: toArrangement(next), linkIds: linkOrder(next) },
      { onSettled: () => setPendingOrder(null) }
    );
  }

  const isLoading = blocksQuery.isPending || linksQuery.isPending;
  const isError = blocksQuery.isError || linksQuery.isError;

  const header = (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <Link to="/appearance" className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-800">
          <ChevronLeft size={14} aria-hidden />
          Appearance
        </Link>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-900">Page editor</h1>
        <p className="mt-1 text-sm text-zinc-500">Everything on your page, in order. Your template decides how each item looks.</p>
      </div>
      {!isLoading && !isError && (
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500" role="status" aria-live="polite">
            {saving ? (
              <>
                <Loader2 size={13} className="animate-spin" aria-hidden /> Saving
              </>
            ) : (
              <>
                <Check size={13} className="text-green-600" aria-hidden /> All changes saved
              </>
            )}
          </span>
          <AddBlockMenu
            includeLink
            label="Add"
            disabled={false}
            onPick={(type) => setEditing(type === "link" ? { kind: "link" } : { kind: "block", type })}
          />
        </div>
      )}
    </div>
  );

  if (isLoading) {
    return (
      <main className="w-full p-6">
        <LayoutSkeleton />
      </main>
    );
  }

  if (isError) {
    return (
      <main className="w-full p-6">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-6">
          {header}
          <LoadError
            subject="your page"
            error={blocksQuery.error ?? linksQuery.error}
            retrying={blocksQuery.isFetching || linksQuery.isFetching}
            onRetry={() => {
              blocksQuery.refetch();
              linksQuery.refetch();
            }}
          />
        </div>
      </main>
    );
  }

  return (
    <>
      <main className="w-full p-6">
        <div className="stagger-in mx-auto flex max-w-[1320px] flex-col gap-6">
          {header}

          {suggestion && (
            <div role="status" className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-600">
                <Heading size={15} aria-hidden />
              </span>
              <p className="min-w-0 flex-1 text-sm text-zinc-700">
                Add a <span className="font-semibold text-zinc-900">"{suggestion.label}"</span> section? Sections make a page easier to scan.
              </p>
              <button
                type="button"
                onClick={() => void addSuggestedHeader()}
                disabled={addingHeader}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-60"
              >
                {addingHeader && <Loader2 size={13} className="animate-spin" aria-hidden />}
                Add section
              </button>
              <button
                type="button"
                onClick={() => setSuggestion(null)}
                aria-label="Dismiss suggestion"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X size={15} />
              </button>
            </div>
          )}

          {actionError && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {errorMessage(actionError, "Couldn't save that change. Please try again.")}
            </p>
          )}

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_440px]">
            <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <header className="flex items-center justify-between gap-3 border-b border-zinc-100 px-5 py-4">
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-zinc-900">Your page</h2>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {items.length} item{items.length === 1 ? "" : "s"} · {links.length} link{links.length === 1 ? "" : "s"}, {blocks.length} block
                    {blocks.length === 1 ? "" : "s"} (up to {MAX_BLOCKS}) · drag to reorder
                    {isGrid && " · tile sizes apply to Bento"}
                  </p>
                </div>
              </header>

              {items.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-500">
                    <LayoutGrid size={20} strokeWidth={1.75} aria-hidden />
                  </span>
                  <h3 className="mt-4 text-[15px] font-semibold text-zinc-900">Your page is empty</h3>
                  <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-zinc-500">
                    Add a link, a header to start a section, or a video, song, photo or note. Use <span className="font-medium text-zinc-700">Add</span> above.
                  </p>
                </div>
              ) : (
                <div className="p-3">
                  <SortableList
                    ids={items.map((item) => item.key)}
                    onMove={(activeKey, overKey) => reorder(moveTo(items, activeKey, overKey))}
                    disabled={arrange.isPending}
                    className="flex flex-col gap-1.5"
                  >
                    {items.map((item, index) => (
                      <SortableItem key={item.key} id={item.key}>
                        {({ handleProps, isDragging }) => {
                          const common = {
                            dragHandleProps: handleProps,
                            isDragging,
                            canMoveUp: index > 0,
                            canMoveDown: index < items.length - 1,
                            onMove: (step: -1 | 1) => reorder(moveBy(items, item.key, step)),
                            showSize: isGrid,
                          };
                          const row = item.kind === "link" ? (
                            <LinkLayoutRow
                              {...common}
                              link={item.link}
                              busy={updateLink.isPending && updateLink.variables?.id === item.link.id}
                              onToggle={() => updateLink.mutate({ id: item.link.id, isActive: !item.link.isActive })}
                              onSize={(size) => updateLink.mutate({ id: item.link.id, size })}
                              onStyle={() => setEditing({ kind: "style", link: item.link })}
                              onEdit={() => setEditing({ kind: "link", link: item.link })}
                              onDelete={() => setDeleting({ kind: "link", link: item.link })}
                            />
                          ) : (
                            <BlockLayoutRow
                              {...common}
                              block={item.block}
                              busy={updateBlock.isPending && updateBlock.variables?.id === item.block.id}
                              onToggle={() => updateBlock.mutate({ id: item.block.id, input: { isActive: !item.block.isActive } })}
                              onSize={(size) => updateBlock.mutate({ id: item.block.id, input: { size } })}
                              onLayout={() =>
                                updateBlock.mutate({ id: item.block.id, input: { layout: item.block.layout === "featured" ? "compact" : "featured" } })
                              }
                              onEdit={() => setEditing({ kind: "block", type: item.block.type, block: item.block })}
                              onDelete={() => setDeleting({ kind: "block", block: item.block })}
                            />
                          );
                          // Items inside a section sit indented under it, so the grouping reads at a glance.
                          return owners.has(item.key) ? <div className="ml-5 border-l-2 border-zinc-100 pl-3">{row}</div> : row;
                        }}
                      </SortableItem>
                    ))}
                  </SortableList>

                  {featureCandidate && (
                    <div role="status" className="mt-3 flex flex-wrap items-center gap-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5">
                      <Sparkles size={14} className="shrink-0 text-orange-500" aria-hidden />
                      <p className="min-w-0 flex-1 text-xs leading-5 text-zinc-600">
                        <span className="font-medium text-zinc-900">Feature your most important item to make it stand out.</span>{" "}
                        {featureCandidate.kind === "block" ? "A featured video shows as a large 16:9 card." : "A featured link shows as a large card with its page's picture."}
                      </p>
                      <button
                        type="button"
                        onClick={() => void featureItem(featureCandidate)}
                        disabled={featuring || saving}
                        className="inline-flex h-8 max-w-full items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-800 shadow-sm transition-colors hover:bg-zinc-100 disabled:opacity-60"
                      >
                        {featuring && <Loader2 size={13} className="animate-spin" aria-hidden />}
                        <span className="truncate">
                          Feature “{featureCandidate.kind === "block" ? featureCandidate.block.title || "your video" : featureCandidate.link.title}”
                        </span>
                      </button>
                    </div>
                  )}

                  {featuredCount > FEATURED_LIMIT && (
                    <p role="status" className="mt-3 flex gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-800">
                      <Info size={14} className="mt-0.5 shrink-0" aria-hidden />
                      <span>
                        {featuredCount} items are featured. Pages look best with 1–2 featured items; keep the rest compact so they sit in line with your links.
                      </span>
                    </p>
                  )}

                  <p className="mt-3 flex gap-2 rounded-lg bg-zinc-50 px-3 py-2.5 text-xs leading-5 text-zinc-500">
                    <Info size={14} className="mt-0.5 shrink-0 text-zinc-400" aria-hidden />
                    <span>
                      Hidden items stay in place but visitors don't see them. Some templates show social links as a row of icons under
                      your name; blocks placed after one of those show after the nearest button above.
                    </span>
                  </p>
                </div>
              )}
            </section>

            <LivePreview profile={previewProfile} render={renderPreview} />
          </div>
        </div>
      </main>

      {editing?.kind === "block" && (
        <BlockEditorModal
          key={editing.block?.id ?? editing.type}
          type={editing.type}
          block={editing.block}
          otherFeatured={featuredCount - (editing.block?.layout === "featured" && editing.block.isActive ? 1 : 0)}
          defaultLayout={editing.type === "video" && !hasVideo && featuredCount === 0 ? "featured" : "compact"}
          sectionChoices={editing.type === "header" ? sectionChoices(editing.block && `block:${editing.block.id}`) : undefined}
          sectionItems={
            editing.block ? items.filter((item) => owners.get(item.key) === `block:${editing.block?.id}`).map((item) => item.key) : []
          }
          onSectionSaved={placeSection}
          onAdded={suggestHeader}
          onClose={() => setEditing(null)}
        />
      )}
      {editing?.kind === "link" && <LinkFormModal link={editing.link} onClose={() => setEditing(null)} />}
      {editing?.kind === "style" && (
        <LinkStyleModal
          link={editing.link}
          highlightedElsewhere={links.find((other) => other.highlight && other.id !== editing.link.id)?.title}
          onClose={() => setEditing(null)}
        />
      )}

      <ConfirmDialog
        open={deleting !== null}
        tone="danger"
        title={deleting?.kind === "link" ? "Delete this link?" : "Delete this block?"}
        description={
          deleting
            ? `"${deleting.kind === "link" ? deleting.link.title : blockName(deleting.block)}" will be removed from your page. This can't be undone.`
            : undefined
        }
        confirmLabel={deleting?.kind === "link" ? "Delete link" : "Delete block"}
        onConfirm={() => {
          if (deleting?.kind === "block") deleteBlock.mutate(deleting.block.id);
          if (deleting?.kind === "link") {
            // Blocks that followed it move up to the link before it, so reload them too.
            deleteLink.mutate(deleting.link.id, { onSuccess: () => queryClient.invalidateQueries({ queryKey: ["blocks"] }) });
          }
          setDeleting(null);
        }}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}
