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
// ─── Default Config ──────────────────────────────────────────
const defaultConfig = {
    pythonEngineUrl: 'http://localhost:8100',
    analyticsBackend: 'console',
    storeType: 'memory',
};
let config = { ...defaultConfig };
let analyticsTracker = null;
// ─── Console Analytics Tracker ───────────────────────────────
const consoleTracker = {
    track(event) {
        console.log(`[yai:analytics] ${event.type}`, event.metadata ?? '');
    },
    identify(userId) {
        console.log(`[yai:analytics] identify: ${userId}`);
    },
    async flush() { },
};
// ─── SDK Facade ──────────────────────────────────────────────
export const yai = {
    // ── Configuration ──────────────────────────────────────────
    configure(userConfig) {
        config = { ...config, ...userConfig };
        if (config.analyticsBackend === 'console') {
            analyticsTracker = consoleTracker;
        }
        else if (config.analyticsBackend === 'custom' && config.analyticsCallback) {
            analyticsTracker = {
                track(event) { config.analyticsCallback(event); },
                identify() { },
                async flush() { },
            };
        }
    },
    getConfig() {
        return { ...config };
    },
    // ── Model Registry ─────────────────────────────────────────
    registerModel(model) {
        registry.register(model);
        this.analytics.track({ type: 'prediction_viewed', metadata: { modelId: model.id, action: 'registered' } });
    },
    getModel(modelId) {
        return registry.get(modelId);
    },
    listModels() {
        return registry.list();
    },
    // ── Prediction ─────────────────────────────────────────────
    async predict(modelId, input) {
        const model = registry.get(modelId);
        return model.predict(input);
    },
    // ── Explanation ────────────────────────────────────────────
    async explain(modelId, input, userId) {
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
    async counterfactual(modelId, input, options) {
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
        return data;
    },
    // ── Action Recommendations ─────────────────────────────────
    async recommend(modelId, input, options) {
        const model = registry.get(modelId);
        const explanation = await model.explain(input);
        explanation.trustScore = computeTrustScore(explanation);
        const meta = model.metadata();
        const features = meta.features.length > 0
            ? meta.features
            : Object.keys(input).map((name) => ({
                name,
                type: 'continuous',
                modifiable: true,
            }));
        return generateRecommendations(explanation, input, features, options?.counterfactuals, options?.causalEffects);
    },
    // ── Timeline ───────────────────────────────────────────────
    timeline(userId) {
        this.analytics.track({ type: 'timeline_viewed', userId });
        return explanationStore.getTimeline(userId);
    },
    // ── Trust Score ────────────────────────────────────────────
    trustScore(explanation) {
        return computeTrustScore(explanation);
    },
    // ── Feedback ───────────────────────────────────────────────
    feedback: {
        submit(userId, submission) {
            analyticsTracker?.track({
                type: 'feedback_submitted',
                timestamp: new Date().toISOString(),
                userId,
                metadata: { rating: submission.rating },
            });
            return feedbackStore.submit(userId, submission);
        },
        list(userId, limit) {
            return feedbackStore.list(userId, limit);
        },
        stats() {
            return feedbackStore.stats();
        },
    },
    // ── Analytics ──────────────────────────────────────────────
    analytics: {
        track(event) {
            const fullEvent = {
                ...event,
                timestamp: new Date().toISOString(),
            };
            analyticsTracker?.track(fullEvent);
        },
        identify(userId, traits) {
            analyticsTracker?.identify(userId, traits);
        },
        async flush() {
            await analyticsTracker?.flush();
        },
        setTracker(tracker) {
            analyticsTracker = tracker;
        },
    },
};
//# sourceMappingURL=yai.js.map