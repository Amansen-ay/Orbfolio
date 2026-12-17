import type { AnalyticsRepository, AnalyticsTotals } from '../ports/analyticsRepository.js';
import type { AddLinkRepository } from '../../links/ports/addLinkRepository.js';
import { ANALYTICS_RANGES, type AnalyticsRange, type DeviceType } from '../../../domain/analytics/analyticsEvent.js';
import { AppError } from '../../errors/AppError.js';

export interface AnalyticsReport {
    days: AnalyticsRange;
    timeZone: string;
    totals: AnalyticsTotals;
    /** The same totals for the period just before, for "+12% vs previous" comparisons. */
    previous: AnalyticsTotals;
    /** One entry per day in the range, zeros included, oldest first. */
    daily: { date: string; views: number; clicks: number }[];
    /** Every link the user has, most clicked first. */
    links: { id: string; title: string; url: string; isActive: boolean; clicks: number }[];
    devices: { device: DeviceType; views: number }[];
    sources: { source: string; views: number }[];
}

const DAY_MS = 24 * 60 * 60 * 1000;

function validTimeZone(value: unknown): string {
    if (typeof value !== "string" || !value || value.length > 64) return "UTC";
    try {
        new Intl.DateTimeFormat("en-US", { timeZone: value });
        return value;
    } catch {
        return "UTC";
    }
}

/** "YYYY-MM-DD" for a moment in a time zone. */
function dateKey(date: Date, timeZone: string) {
    return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

export class GetAnalytics {
    constructor(
        private analytics: AnalyticsRepository,
        private links: AddLinkRepository
    ) {}

    async execute(ownerId: string, daysInput: unknown, timeZoneInput: unknown): Promise<AnalyticsReport> {
        const days = Number(daysInput ?? 7) as AnalyticsRange;
        if (!ANALYTICS_RANGES.includes(days)) {
            throw new AppError(`Range must be one of: ${ANALYTICS_RANGES.join(", ")} days.`, 400);
        }
        const timeZone = validTimeZone(timeZoneInput);

        const to = new Date();
        const from = new Date(to.getTime() - days * DAY_MS);
        const previousFrom = new Date(from.getTime() - days * DAY_MS);

        const [totals, previous, dailyRows, clickRows, devices, sources, links] = await Promise.all([
            this.analytics.totals(ownerId, from, to),
            this.analytics.totals(ownerId, previousFrom, from),
            this.analytics.daily(ownerId, from, to, timeZone),
            this.analytics.clicksByLink(ownerId, from, to),
            this.analytics.viewsByDevice(ownerId, from, to),
            this.analytics.viewsBySource(ownerId, from, to, 8),
            this.links.findLinksByUserId(ownerId),
        ]);

        // Fill in days without events so the chart has every day.
        const byDate = new Map(dailyRows.map((row) => [row.date, row]));
        const daily: AnalyticsReport["daily"] = [];
        for (let i = days - 1; i >= 0; i--) {
            const key = dateKey(new Date(to.getTime() - i * DAY_MS), timeZone);
            const row = byDate.get(key);
            daily.push({ date: key, views: row?.views ?? 0, clicks: row?.clicks ?? 0 });
        }

        const clicksById = new Map(clickRows.map((row) => [row.linkId, row.clicks]));
        const linkStats = links
            .map((link) => ({
                id: link.id,
                title: link.title,
                url: link.url,
                isActive: link.isActive,
                clicks: clicksById.get(link.id) ?? 0,
            }))
            .sort((a, b) => b.clicks - a.clicks);

        return { days, timeZone, totals, previous, daily, links: linkStats, devices, sources };
    }
}
