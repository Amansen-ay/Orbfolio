import type { BlockRepository } from '../ports/blockRepository.js';
import type { VideoLengthLookup } from '../ports/videoLengthLookup.js';
import type { Block, VideoData } from '../../../domain/blocks/block.js';

/** At most this many lookups per call, so a big page fills in over a few visits instead of one burst. */
const PER_CALL = 4;

/**
 * Videos saved before lengths were looked up (or when the lookup failed) get their length filled in, in the
 * background, so compact rows can show "YouTube · 12:48". Each video is tried once per server run.
 */
export class FillVideoLengths {
    private tried = new Set<string>();

    constructor(
        private blocks: BlockRepository,
        private lookup: VideoLengthLookup
    ) {}

    async execute(blocks: Block[]): Promise<void> {
        const missing = blocks
            .filter((block) => block.type === "video" && !(block.data as VideoData).duration && !this.tried.has(block.id))
            .slice(0, PER_CALL);
        for (const block of missing) {
            this.tried.add(block.id);
            const data = block.data as VideoData;
            const seconds = await this.lookup.lengthOf(data.url).catch(() => undefined);
            if (!seconds) continue;
            const fresh = await this.blocks.findById(block.id);
            if (!fresh || fresh.type !== "video" || (fresh.data as VideoData).url !== data.url) continue;
            await this.blocks.update({ ...fresh, data: { ...(fresh.data as VideoData), duration: seconds } });
        }
        if (this.tried.size > 50_000) this.tried.clear();
    }
}
