import type { TimelineEntry, TimelineResult, ExplanationResult } from './types.js';
declare class ExplanationStore {
    private store;
    private sessionCounter;
    /**
     * Record a new explanation for a user session.
     */
    addEntry(userId: string, explanation: ExplanationResult, riskScore: number): TimelineEntry;
    /**
     * Retrieve timeline for a user.
     */
    getTimeline(userId: string): TimelineResult;
    /**
     * Get the most recent top-3 features for a user (for consistency tracking).
     */
    getLatestTop3(userId: string): string[] | null;
    clear(userId?: string): void;
}
export declare const explanationStore: ExplanationStore;
export {};
//# sourceMappingURL=store.d.ts.map