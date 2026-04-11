import type { AnalyticsEvent, AnalyticsTracker, AnalyticsEventType } from '@yai/core';
export interface AnalyticsConfig {
    backend: 'console' | 'posthog' | 'custom';
    posthogApiKey?: string;
    posthogHost?: string;
    customHandler?: (event: AnalyticsEvent) => void;
    batchSize?: number;
    flushIntervalMs?: number;
}
/**
 * Create a pluggable analytics tracker.
 */
export declare function createTracker(config: AnalyticsConfig): AnalyticsTracker;
/**
 * All trackable event types.
 */
export declare const EVENT_TYPES: AnalyticsEventType[];
export type { AnalyticsEvent, AnalyticsTracker, AnalyticsEventType } from '@yai/core';
//# sourceMappingURL=index.d.ts.map