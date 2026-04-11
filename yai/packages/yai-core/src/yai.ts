// ─── YAI SDK — Top-Level Facade ───────────────────────────────
// The single entry point for interacting with the YAI platform.
//
//   import { yai } from '@yai/core';
//   yai.registerModel(myModel);
//   const result = await yai.predict('my-model', input);

import { registry } from './registry.js';
import { explanationStore } from './store.js';
import { computeTrustScore } from './trust.js';
import { generateRecommendations } from './recommend.js';
import { feedbackStore } from './feedback.js';
import type {
  YAIModel,
  YAIConfig,
  PredictionResult,
  ExplanationResult,
  CounterfactualResult,
  ActionRecommendation,
  TimelineResult,
  FeedbackSubmission,
  FeedbackRecord,
  TrustScore,
  AnalyticsEvent,
  AnalyticsTracker,
  CausalEffect,
  FeatureDescriptor,
} from './types.js';

// ─── Default Config ──────────────────────────────────────────
const defaultConfig: YAIConfig = {
  pythonEngineUrl: 'http://localhost:8100',
  analyticsBackend: 'console',
  storeType: 'memory',
};

let config: YAIConfig = { ...defaultConfig };
let analyticsTracker: AnalyticsTracker | null = null;

// ─── Console Analytics Tracker ───────────────────────────────
const consoleTracker: AnalyticsTracker = {
  track(event: AnalyticsEvent) {
    console.log(`[yai:analytics] ${event.type}`, event.metadata ?? '');
  },
  identify(userId: string) {
    console.log(`[yai:analytics] identify: ${userId}`);
  },
  async flush() {},
};

// ─── SDK Facade ──────────────────────────────────────────────

export const yai = {
  // ── Configuration ──────────────────────────────────────────

  configure(userConfig: Partial<YAIConfig>): void {
    config = { ...config, ...userConfig };

    if (config.analyticsBackend === 'console') {
      analyticsTracker = consoleTracker;
    } else if (config.analyticsBackend === 'custom' && config.analyticsCallback) {
      analyticsTracker = {
        track(event) { config.analyticsCallback!(event); },
        identify() {},
        async flush() {},
      };
    }
  },

  getConfig(): YAIConfig {
    return { ...config };
  },

  // ── Model Registry ─────────────────────────────────────────

  registerModel(model: YAIModel): void {
    registry.register(model);
    this.analytics.track({ type: 'prediction_viewed', metadata: { modelId: model.id, action: 'registered' } });
  },

  getModel(modelId: string): YAIModel {
    return registry.get(modelId);
  },

  listModels() {
    return registry.list();
  },

  // ── Prediction ─────────────────────────────────────────────

  async predict(modelId: string, input: Record<string, number>): Promise<PredictionResult> {
    const model = registry.get(modelId);
    return model.predict(input);
  },

  // ── Explanation ────────────────────────────────────────────

  async explain(
    modelId: string,
    input: Record<string, number>,
    userId?: string
  ): Promise<ExplanationResult> {
    const model = registry.get(modelId);
    const explanation = await model.explain(input);

    // Compute trust score
    explanation.trustScore = computeTrustScore(explanation);

    // Store in timeline if userId provided
    if (userId) {
      explanationStore.addEntry(userId, explanation, explanation.prediction);
    }

    this.analytics.track({
      type: 'explanation_opened',
      userId,
      modelId,
      metadata: { trustScore: explanation.trustScore.score },
    });

    return explanation;
  },

  // ── Counterfactual ─────────────────────────────────────────

  async counterfactual(
    modelId: string,
    input: Record<string, number>,
    options?: { desiredRange?: [number, number]; count?: number }
  ): Promise<CounterfactualResult> {
    const url = `${config.pythonEngineUrl}/counterfactual/generate`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model_id: modelId,
        instance: input,
        desired_range: options?.desiredRange ?? [0, 0.3],
        total_cfs: options?.count ?? 3,
      }),
    });

    if (!res.ok) {
      throw new Error(`Counterfactual engine returned ${res.status}`);
    }

    const data = await res.json();

    this.analytics.track({
      type: 'counterfactual_viewed',
      modelId,
      metadata: { count: data.counterfactuals?.length },
    });

    return data as CounterfactualResult;
  },

  // ── Action Recommendations ─────────────────────────────────

  async recommend(
    modelId: string,
    input: Record<string, number>,
    options?: {
      counterfactuals?: CounterfactualResult;
      causalEffects?: CausalEffect[];
    }
  ): Promise<ActionRecommendation[]> {
    const model = registry.get(modelId);
    const explanation = await model.explain(input);
    explanation.trustScore = computeTrustScore(explanation);

    const meta = model.metadata();
    const features: FeatureDescriptor[] = meta.features.length > 0
      ? meta.features
      : Object.keys(input).map((name) => ({
          name,
          type: 'continuous' as const,
          modifiable: true,
        }));

    return generateRecommendations(
      explanation,
      input,
      features,
      options?.counterfactuals,
      options?.causalEffects
    );
  },

  // ── Timeline ───────────────────────────────────────────────

  timeline(userId: string): TimelineResult {
    this.analytics.track({ type: 'timeline_viewed', userId });
    return explanationStore.getTimeline(userId);
  },

  // ── Trust Score ────────────────────────────────────────────

  trustScore(explanation: ExplanationResult): TrustScore {
    return computeTrustScore(explanation);
  },

  // ── Feedback ───────────────────────────────────────────────

  feedback: {
    submit(userId: string, submission: FeedbackSubmission): FeedbackRecord {
      analyticsTracker?.track({
        type: 'feedback_submitted',
        timestamp: new Date().toISOString(),
        userId,
        metadata: { rating: submission.rating },
      });
      return feedbackStore.submit(userId, submission);
    },

    list(userId?: string, limit?: number) {
      return feedbackStore.list(userId, limit);
    },

    stats() {
      return feedbackStore.stats();
    },
  },

  // ── Analytics ──────────────────────────────────────────────

  analytics: {
    track(event: Omit<AnalyticsEvent, 'timestamp'>) {
      const fullEvent: AnalyticsEvent = {
        ...event,
        timestamp: new Date().toISOString(),
      };
      analyticsTracker?.track(fullEvent);
    },

    identify(userId: string, traits?: Record<string, unknown>) {
      analyticsTracker?.identify(userId, traits);
    },

    async flush() {
      await analyticsTracker?.flush();
    },

    setTracker(tracker: AnalyticsTracker) {
      analyticsTracker = tracker;
    },
  },
};
