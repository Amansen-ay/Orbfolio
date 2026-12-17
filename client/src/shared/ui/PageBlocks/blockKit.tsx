import type { ReactNode } from "react";
import type { PublicBlock } from "@/shared/api/blocks";
import type { PublicLink } from "@/shared/api/publicProfile";
import type { BlockTokens } from "@/shared/config/templateBlocks";
import { AudioPlayer } from "./AudioPlayer";
import { CompactAudio, CompactImage, CompactVideo } from "./CompactMedia";
import { FeaturedLink } from "./FeaturedLink";
import { ImageGallery } from "./ImageGallery";
import { isFeaturedBlock } from "./pageItems";
import { SectionHeader, TextBlock } from "./TextBlocks";
import { VideoCard } from "./VideoCard";

type BlockOf<T extends PublicBlock["type"]> = Extract<PublicBlock, { type: T }>;

/** Context a block component gets besides its block. */
export type BlockContext = { tokens: BlockTokens; linkIcon?: (url: string) => ReactNode };

/** A template's own version of a block type. Leave one out and the shared component is used with the template's tokens. */
export type BlockComponents = {
  header: (props: { block: BlockOf<"header">; number: number } & BlockContext) => ReactNode;
  video: (props: { block: BlockOf<"video"> } & BlockContext) => ReactNode;
  music: (props: { block: BlockOf<"music"> } & BlockContext) => ReactNode;
  gallery: (props: { block: BlockOf<"gallery"> } & BlockContext) => ReactNode;
  text: (props: { block: BlockOf<"text"> } & BlockContext) => ReactNode;
  featured: (props: { link: PublicLink; index: number } & BlockContext) => ReactNode;
};

export const BASE_COMPONENTS: BlockComponents = {
  header: ({ block, tokens }) => <SectionHeader block={block} align={tokens.align} />,
  video: ({ block }) => (isFeaturedBlock(block) ? <VideoCard block={block} /> : <CompactVideo block={block} />),
  music: ({ block }) => (isFeaturedBlock(block) ? <AudioPlayer block={block} /> : <CompactAudio block={block} />),
  gallery: ({ block }) => (isFeaturedBlock(block) ? <ImageGallery block={block} /> : <CompactImage block={block} />),
  text: ({ block, tokens }) => <TextBlock block={block} onSurface={tokens.textOnSurface} align={tokens.align} />,
  featured: ({ link, linkIcon, tokens }) => <FeaturedLink link={link} icon={linkIcon?.(link.url)} align={tokens.align} />,
};

/** One block through the template's kit. Also used by the Bento grid for its tiles. */
export function renderBlock(block: PublicBlock, kit: BlockComponents, ctx: BlockContext, headerNumber = 1): ReactNode {
  switch (block.type) {
    case "header":
      return kit.header({ block, number: headerNumber, ...ctx });
    case "video":
      return kit.video({ block, ...ctx });
    case "music":
      return kit.music({ block, ...ctx });
    case "gallery":
      return kit.gallery({ block, ...ctx });
    case "text":
      return kit.text({ block, ...ctx });
  }
}
