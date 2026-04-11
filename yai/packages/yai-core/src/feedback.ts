// ─── Feedback Store ───────────────────────────────────────────

import type { FeedbackSubmission, FeedbackRecord } from './types.js';

let counter = 0;

class FeedbackStore {
  private records: FeedbackRecord[] = [];

  submit(userId: string, submission: FeedbackSubmission): FeedbackRecord {
    counter++;
    const record: FeedbackRecord = {
      ...submission,
      feedbackId: `fb_${counter.toString(36).padStart(6, '0')}`,
      userId,
      submittedAt: new Date().toISOString(),
    };
    this.records.push(record);
    return record;
  }

  list(userId?: string, limit = 50): FeedbackRecord[] {
    const filtered = userId
      ? this.records.filter((r) => r.userId === userId)
      : this.records;
    return filtered.slice(-limit);
  }

  stats(): { total: number; avgRating: number; actedRate: number } {
    const total = this.records.length;
    if (total === 0) return { total: 0, avgRating: 0, actedRate: 0 };

    const avgRating = this.records.reduce((s, r) => s + r.rating, 0) / total;
    const actedRate = this.records.filter((r) => r.actedOnRecommendation).length / total;

    return {
      total,
      avgRating: Math.round(avgRating * 100) / 100,
      actedRate: Math.round(actedRate * 10000) / 10000,
    };
  }

  clear(): void {
    this.records.length = 0;
  }
}

export const feedbackStore = new FeedbackStore();
