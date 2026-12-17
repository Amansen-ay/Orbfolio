import type { AnalyticsEvent, DeviceType } from '../../../domain/analytics/analyticsEvent.js';

export interface AnalyticsTotals {
    views: number;
    clicks: number;
    visitors: number;
}

export interface AnalyticsRepository {
    save(event: AnalyticsEvent): Promise<void>;
    /** Remove every event for a page, when its owner deletes their account. */
    deleteByOwner(ownerId: string): Promise<void>;
    /** True when this visitor already viewed the page since the given time. */
    hasRecentView(ownerId: string, visitor: string, since: Date): Promise<boolean>;
    totals(ownerId: string, from: Date, to: Date): Promise<AnalyticsTotals>;
    /** Views and clicks per calendar day ("YYYY-MM-DD") in the given time zone. */
    daily(ownerId: string, from: Date, to: Date, timeZone: string): Promise<{ date: string; views: number; clicks: number }[]>;
    clicksByLink(ownerId: string, from: Date, to: Date): Promise<{ linkId: string; clicks: number }[]>;
    viewsByDevice(ownerId: string, from: Date, to: Date): Promise<{ device: DeviceType; views: number }[]>;
    viewsBySource(ownerId: string, from: Date, to: Date, limit: number): Promise<{ source: string; views: number }[]>;
}
