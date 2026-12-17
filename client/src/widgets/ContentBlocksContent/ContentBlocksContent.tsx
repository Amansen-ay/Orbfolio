import { useState } from "react";
import { problemSentence } from "@/shared/api/requestProblem";
import { Link } from "react-router-dom";
import { ExternalLink, LayoutGrid, Rows3 } from "lucide-react";
import { useCurrentLinks } from "@/shared/hooks/useCurrentLinks";
import type { ServerLink } from "@/widgets/MyLinksContent/model/linkList";
import { getPreviewIcon } from "@/widgets/DashboardContent/ui/previewIcon";
import { MAX_BLOCKS, type Block, type BlockType } from "@/shared/api/blocks";
import { useBlocks, useDeleteBlock, useUpdateBlock } from "@/shared/hooks/useBlocks";
import { useCurrentUser } from "@/shared/hooks/useCurrentUser";
import { ConfirmDialog } from "@/shared/ui/ConfirmDialog";
import { PageFlow } from "@/shared/ui/PageBlocks";
import { DEFAULT_PROFILE_THEME, profileThemeStyle, themeFromAppearance } from "@/shared/config/profileTheme";
import { optionStyleVars } from "@/shared/config/appearanceOptions";
import { publicProfileUrl } from "@/shared/config/site";
import type { SavedAppearance } from "@/shared/api/user";
import { AddBlockMenu } from "./ui/AddBlockMenu";
import { BlockRow } from "./ui/BlockRow";
import { BlockEditorModal } from "./ui/BlockEditorModal";
import { BlockPreviewSkeleton, BlockRowsSkeleton } from "./ui/ContentSkeleton";
import { BLOCK_TYPE_INFO, blockName, placementLabel } from "./model/blockTypes";

type Editing = { type: BlockType; block?: Block } | null;

export function ContentBlocksContent() {
  const { data, isLoading, isError, error } = useBlocks();
  const { data: user } = useCurrentUser();
  const { data: linkData, isLoading: linksLoading } = useCurrentLinks();
  const links = (linkData ?? []) as ServerLink[];
  const shownLinks = links.filter((link) => link.isActive);
  const update = useUpdateBlock();
  const remove = useDeleteBlock();
  const [editing, setEditing] = useState<Editing>(null);
  const [deleting, setDeleting] = useState<Block | null>(null);

  const blocks = [...(data ?? [])].sort((a, b) => a.order - b.order);
  const live = blocks.filter((block) => block.isActive);
  const full = blocks.length >= MAX_BLOCKS;

  // Preview in the owner's own colors, fonts and corner style.
  const appearance: SavedAppearance | undefined = user?.appearance;
  const previewStyle = {
    ...profileThemeStyle(appearance?.colors ? themeFromAppearance(appearance.colors) : DEFAULT_PROFILE_THEME),
    ...optionStyleVars(appearance?.options),
  };

  return (
    <>
      <main className="w-full p-6">
        <div className="stagger-in mx-auto flex max-w-[1280px] flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Content</h1>
              <p className="mt-1 text-sm text-zinc-500">Videos, music, photos and text for your page. Choose where each one appears in Page layout.</p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/appearance/layout"
                className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-3.5 text-sm font-medium text-zinc-700 shadow-sm transition-colors hover:bg-zinc-50"
              >
                <Rows3 size={15} aria-hidden />
                Arrange on page
              </Link>
              <AddBlockMenu onPick={(type) => setEditing({ type })} disabled={full || isLoading} />
            </div>
          </div>

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
            {/* Block list */}
            <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <header className="flex items-center justify-between gap-3 border-b border-zinc-100 px-5 py-4">
                <div>
                  <h2 className="text-sm font-semibold text-zinc-900">Blocks</h2>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {isLoading ? "Loading…" : `${live.length} of ${blocks.length} shown · up to ${MAX_BLOCKS} · in page order`}
                  </p>
                </div>
              </header>

              {isLoading ? (
                <BlockRowsSkeleton />
              ) : isError ? (
                <p className="px-5 py-14 text-center text-sm text-zinc-500">Couldn't load your blocks. {problemSentence(error)}</p>
              ) : blocks.length === 0 ? (
                <div className="px-5 py-10">
                  <div className="mx-auto max-w-lg text-center">
                    <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500">
                      <LayoutGrid size={18} aria-hidden />
                    </span>
                    <p className="mt-3 text-sm font-medium text-zinc-900">Make your page more than links</p>
                    <p className="mt-1 text-sm text-zinc-500">Add your latest video, a song you love, your best photos or a short note.</p>
                  </div>
                  <div className="mx-auto mt-6 grid max-w-lg gap-2 sm:grid-cols-2">
                    {BLOCK_TYPE_INFO.map(({ type, label, description, icon: Icon }) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setEditing({ type })}
                        className="flex items-start gap-3 rounded-lg border border-zinc-200 p-3 text-left transition-colors hover:border-orange-200 hover:bg-orange-50/40"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600">
                          <Icon size={15} aria-hidden />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-medium text-zinc-900">{label}</span>
                          <span className="block text-xs leading-5 text-zinc-500">{description}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-zinc-100">
                  {blocks.map((block) => (
                        <BlockRow
                          key={block.id}
                          block={block}
                          placement={placementLabel(block, links)}
                          onToggle={() => update.mutate({ id: block.id, input: { isActive: !block.isActive } })}
                          onEdit={() => setEditing({ type: block.type, block })}
                          onDelete={() => setDeleting(block)}
                          isToggling={update.isPending && update.variables?.id === block.id}
                          isDeleting={remove.isPending && remove.variables === block.id}
                        />
                  ))}
                </div>
              )}

              {full && <p className="border-t border-zinc-100 px-5 py-3 text-xs text-zinc-500">You've reached {MAX_BLOCKS} blocks. Delete one to add another.</p>}
            </section>

            {/* Preview in the page's own colors */}
            <aside className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] xl:sticky xl:top-6">
              <header className="flex items-center justify-between gap-3 border-b border-zinc-100 px-5 py-4">
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-zinc-900">Preview</h2>
                  <p className="mt-0.5 text-xs text-zinc-500">Your page order, as visitors see it</p>
                </div>
                {user?.username && (
                  <a
                    href={publicProfileUrl(user.username)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 shadow-sm transition-colors hover:bg-zinc-50"
                  >
                    View page
                    <ExternalLink size={12} aria-hidden />
                  </a>
                )}
              </header>
              <div className="max-h-[calc(100dvh-14rem)] overflow-y-auto bg-(--pp-bg) p-4" style={previewStyle}>
                {isLoading || linksLoading ? (
                  <BlockPreviewSkeleton />
                ) : live.length > 0 ? (
                  <PageFlow
                    template="default"
                    links={shownLinks}
                    allLinks={links}
                    blocks={live}
                    renderLinks={(run) => (
                      <ul className="space-y-2">
                        {run.map((link) => (
                          <li
                            key={link.id}
                            className="flex h-11 items-center gap-2.5 rounded-[var(--pp-btn-radius,0.75rem)] border border-(--pp-border) bg-(--pp-surface) px-3"
                          >
                            <span className="flex shrink-0 text-(--pp-accent) [&_svg]:h-4 [&_svg]:w-4">{getPreviewIcon(link.url)}</span>
                            <span className="truncate text-sm font-medium text-(--pp-heading)">{link.title}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  />
                ) : (
                  <p className="py-12 text-center text-sm text-(--pp-text)">Blocks you add and switch on will appear here.</p>
                )}
              </div>
            </aside>
          </div>
        </div>
      </main>

      {editing && <BlockEditorModal key={editing.block?.id ?? editing.type} type={editing.type} block={editing.block} onClose={() => setEditing(null)} />}

      <ConfirmDialog
        open={deleting !== null}
        tone="danger"
        title="Delete this block?"
        description={deleting ? `"${blockName(deleting)}" will be removed from your page. This can't be undone.` : undefined}
        confirmLabel="Delete block"
        onConfirm={() => {
          if (deleting) remove.mutate(deleting.id);
          setDeleting(null);
        }}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}
