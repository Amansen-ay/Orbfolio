import mongoose from 'mongoose';
import { BLOCK_LAYOUTS, BLOCK_PLACEMENTS, BLOCK_TYPES, TILE_SIZES, type Block } from '../../../../domain/blocks/block.js';

const BlockSchema = new mongoose.Schema<Block>(
    {
        id: { type: String, required: true, unique: true },
        userId: { type: String, required: true },
        type: { type: String, enum: BLOCK_TYPES, required: true },
        title: { type: String, trim: true },
        // Shape depends on `type`; checked by the domain before every write.
        data: { type: mongoose.Schema.Types.Mixed, required: true },
        placement: { type: String, enum: BLOCK_PLACEMENTS },
        afterLinkId: { type: String },
        size: { type: String, enum: TILE_SIZES },
        layout: { type: String, enum: BLOCK_LAYOUTS },
        order: { type: Number, required: true },
        isActive: { type: Boolean, required: true },
    },
    { timestamps: true, minimize: false }
);

// Listing a page's blocks in order is the hot path.
BlockSchema.index({ userId: 1, order: 1 });

const BlockModel = mongoose.model<Block>("Block", BlockSchema);
export default BlockModel;
