import mongoose from 'mongoose';
import { ANALYTICS_RETENTION_DAYS, type AnalyticsEvent } from '../../../../domain/analytics/analyticsEvent.js';

const AnalyticsEventSchema = new mongoose.Schema<AnalyticsEvent>(
    {
        id: { type: String, required: true },
        ownerId: { type: String, required: true },
        type: { type: String, enum: ["view", "click"], required: true },
        linkId: { type: String, required: false },
        device: { type: String, enum: ["mobile", "tablet", "desktop"], required: true },
        source: { type: String, required: true },
        visitor: { type: String, required: true },
        createdAt: { type: Date, required: true },
    },
    { versionKey: false }
);

// Every report filters by owner and time.
AnalyticsEventSchema.index({ ownerId: 1, createdAt: -1 });
// Repeat-view check.
AnalyticsEventSchema.index({ ownerId: 1, visitor: 1, createdAt: -1 });
// Old events delete themselves.
AnalyticsEventSchema.index({ createdAt: 1 }, { expireAfterSeconds: ANALYTICS_RETENTION_DAYS * 24 * 60 * 60 });

const AnalyticsEventModel = mongoose.model<AnalyticsEvent>("AnalyticsEvent", AnalyticsEventSchema);

export default AnalyticsEventModel;
