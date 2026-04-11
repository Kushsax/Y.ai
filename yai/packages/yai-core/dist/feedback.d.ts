import type { FeedbackSubmission, FeedbackRecord } from './types.js';
declare class FeedbackStore {
    private records;
    submit(userId: string, submission: FeedbackSubmission): FeedbackRecord;
    list(userId?: string, limit?: number): FeedbackRecord[];
    stats(): {
        total: number;
        avgRating: number;
        actedRate: number;
    };
    clear(): void;
}
export declare const feedbackStore: FeedbackStore;
export {};
//# sourceMappingURL=feedback.d.ts.map