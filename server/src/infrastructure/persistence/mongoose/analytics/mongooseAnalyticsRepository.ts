import type { AnalyticsRepository, AnalyticsTotals } from '../../../../application/analytics/ports/analyticsRepository.js';
import type { AnalyticsEvent, DeviceType } from '../../../../domain/analytics/analyticsEvent.js';
import AnalyticsEventModel from './analyticsEventModel.js';

function range(ownerId: string, from: Date, to: Date) {
    return { ownerId, createdAt: { $gte: from, $lt: to } };
}

export class MongooseAnalyticsRepository implements AnalyticsRepository {
    async save(event: AnalyticsEvent): Promise<void> {
        await AnalyticsEventModel.create(event);
    }

    async deleteByOwner(ownerId: string): Promise<void> {
        await AnalyticsEventModel.deleteMany({ ownerId });
    }

    async hasRecentView(ownerId: string, visitor: string, since: Date): Promise<boolean> {
        const found = await AnalyticsEventModel.exists({ ownerId, visitor, type: "view", createdAt: { $gte: since } });
        return Boolean(found);
    }

    async totals(ownerId: string, from: Date, to: Date): Promise<AnalyticsTotals> {
        const [row] = await AnalyticsEventModel.aggregate<{ views: number; clicks: number; visitors: string[] }>([
            { $match: range(ownerId, from, to) },
            {
                $group: {
                    _id: null,
                    views: { $sum: { $cond: [{ $eq: ["$type", "view"] }, 1, 0] } },
                    clicks: { $sum: { $cond: [{ $eq: ["$type", "click"] }, 1, 0] } },
                    visitors: { $addToSet: { $cond: [{ $eq: ["$type", "view"] }, "$visitor", "$$REMOVE"] } },
                },
            },
        ]);
        return { views: row?.views ?? 0, clicks: row?.clicks ?? 0, visitors: row?.visitors.length ?? 0 };
    }

    async daily(ownerId: string, from: Date, to: Date, timeZone: string) {
        const rows = await AnalyticsEventModel.aggregate<{ _id: string; views: number; clicks: number }>([
            { $match: range(ownerId, from, to) },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: timeZone } },
                    views: { $sum: { $cond: [{ $eq: ["$type", "view"] }, 1, 0] } },
                    clicks: { $sum: { $cond: [{ $eq: ["$type", "click"] }, 1, 0] } },
                },
            },
        ]);
        return rows.map((row) => ({ date: row._id, views: row.views, clicks: row.clicks }));
    }

    async clicksByLink(ownerId: string, from: Date, to: Date) {
        const rows = await AnalyticsEventModel.aggregate<{ _id: string; clicks: number }>([
            { $match: { ...range(ownerId, from, to), type: "click" } },
            { $group: { _id: "$linkId", clicks: { $sum: 1 } } },
        ]);
        return rows.map((row) => ({ linkId: row._id, clicks: row.clicks }));
    }

    async viewsByDevice(ownerId: string, from: Date, to: Date) {
        const rows = await AnalyticsEventModel.aggregate<{ _id: DeviceType; views: number }>([
            { $match: { ...range(ownerId, from, to), type: "view" } },
            { $group: { _id: "$device", views: { $sum: 1 } } },
            { $sort: { views: -1 } },
        ]);
        return rows.map((row) => ({ device: row._id, views: row.views }));
    }

    async viewsBySource(ownerId: string, from: Date, to: Date, limit: number) {
        const rows = await AnalyticsEventModel.aggregate<{ _id: string; views: number }>([
            { $match: { ...range(ownerId, from, to), type: "view" } },
            { $group: { _id: "$source", views: { $sum: 1 } } },
            { $sort: { views: -1 } },
            { $limit: limit },
        ]);
        return rows.map((row) => ({ source: row._id, views: row.views }));
    }
}
