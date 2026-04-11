// ─── Explanation Store ────────────────────────────────────────
// Persists explanation timeline entries per user and computes
// cross-session consistency metrics.

import type { TimelineEntry, TimelineResult, ExplanationResult } from './types.js';

class ExplanationStore {
  private store = new Map<string, TimelineEntry[]>();
  private sessionCounter = 0;

  /**
   * Record a new explanation for a user session.
   */
  addEntry(
    userId: string,
    explanation: ExplanationResult,
    riskScore: number
  ): TimelineEntry {
    const entries = this.store.get(userId) ?? [];
    this.sessionCounter++;

    const prevTop3 = entries.length > 0 ? entries[entries.length - 1].top3Features : null;
    const consistencyScore = prevTop3
      ? jaccardSimilarity(prevTop3, explanation.top3Features)
      : 1.0;

    const entry: TimelineEntry = {
      sessionId: `session_${this.sessionCounter}`,
      timestamp: new Date().toISOString(),
      predictionId: explanation.predictionId,
      top3Features: [...explanation.top3Features],
      riskScore: Math.round(riskScore * 10000) / 10000,
      consistencyScore: Math.round(consistencyScore * 10000) / 10000,
      driftFlag: consistencyScore < 0.4,
    };

    entries.push(entry);
    this.store.set(userId, entries);
    return entry;
  }

  /**
   * Retrieve timeline for a user.
   */
  getTimeline(userId: string): TimelineResult {
    const entries = this.store.get(userId) ?? [];
    const consistencyScores = entries
      .map((e) => e.consistencyScore)
      .filter((_, i) => i > 0); // skip first (always 1.0)

    const overallConsistency =
      consistencyScores.length > 0
        ? consistencyScores.reduce((a, b) => a + b, 0) / consistencyScores.length
        : 1.0;

    return {
      userId,
      entries,
      overallConsistency: Math.round(overallConsistency * 10000) / 10000,
      driftEvents: entries.filter((e) => e.driftFlag).length,
    };
  }

  /**
   * Get the most recent top-3 features for a user (for consistency tracking).
   */
  getLatestTop3(userId: string): string[] | null {
    const entries = this.store.get(userId);
    if (!entries || entries.length === 0) return null;
    return entries[entries.length - 1].top3Features;
  }

  clear(userId?: string): void {
    if (userId) {
      this.store.delete(userId);
    } else {
      this.store.clear();
    }
  }
}

/**
 * Jaccard similarity between two feature sets.
 */
function jaccardSimilarity(a: string[], b: string[]): number {
  const setA = new Set(a);
  const setB = new Set(b);
  const intersection = [...setA].filter((x) => setB.has(x)).length;
  const union = new Set([...setA, ...setB]).size;
  return union > 0 ? intersection / union : 1;
}

// Singleton
export const explanationStore = new ExplanationStore();
