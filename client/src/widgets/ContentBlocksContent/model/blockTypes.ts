import { Clapperboard, Images, LayoutList, Music2, Type, type LucideIcon } from "lucide-react";
import type { Block, BlockType } from "@/shared/api/blocks";
import { PROVIDER_NAMES } from "@/shared/config/blockEmbeds";

export type BlockTypeInfo = {
  type: BlockType;
  label: string;
  description: string;
  icon: LucideIcon;
};

export const BLOCK_TYPE_INFO: BlockTypeInfo[] = [
  { type: "header", label: "Section", description: "A titled group of links, videos and more", icon: LayoutList },
  { type: "video", label: "Video", description: "A YouTube or Vimeo video, loaded when played", icon: Clapperboard },
  { type: "music", label: "Audio", description: "A Spotify or SoundCloud player, or your own audio file", icon: Music2 },
  { type: "gallery", label: "Image", description: "One photo or a gallery of up to 10", icon: Images },
  { type: "text", label: "Text", description: "A short note with an optional heading", icon: Type },
];

export function blockTypeInfo(type: BlockType) {
  return BLOCK_TYPE_INFO.find((item) => item.type === type)!;
}

/** One line under the block's name in the list, e.g. "YouTube · youtube.com/watch?v=…". */
export function blockSummary(block: Block): string {
  switch (block.type) {
    case "video":
      return `${PROVIDER_NAMES[block.data.provider]} · ${block.data.mode === "linkOut" ? "opens on its site" : "plays on your page"}`;
    case "music":
      return block.data.provider === "file"
        ? [block.data.artist, "Uploaded audio"].filter(Boolean).join(" · ")
        : `${PROVIDER_NAMES[block.data.provider]} · ${block.data.url.replace(/^https?:\/\/(www\.)?/, "")}`;
    case "gallery":
      return `${block.data.images.length} photo${block.data.images.length === 1 ? "" : "s"} · ${block.data.ratio ?? "1:1"}${block.data.caption ? ` · ${block.data.caption}` : ""}`;
    case "text":
      return block.data.body.replace(/\s+/g, " ").slice(0, 120);
    case "header":
      return block.data.arrange === "carousel" ? "Section · side-by-side cards" : "Section · stacked";
  }
}

/** The name shown in the list: the block's title, or a fallback by type. */
export function blockName(block: Block): string {
  if (block.type === "header") return block.data.text;
  if (block.type === "text" && block.data.heading) return block.data.heading;
  return block.title || blockTypeInfo(block.type).label;
}

/** Where the block sits, for the list: "Top of page", "After GitHub" or "Bottom of page". */
export function placementLabel(block: Pick<Block, "placement" | "afterLinkId">, links: { id: string; title: string }[]): string {
  if (block.placement === "top") return "Top of page";
  if (block.placement === "afterLink" && block.afterLinkId) {
    const link = links.find((item) => item.id === block.afterLinkId);
    return link ? `After ${link.title}` : "After a link";
  }
  return "Bottom of page";
}
