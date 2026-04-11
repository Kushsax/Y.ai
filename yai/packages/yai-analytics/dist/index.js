// ─── @yai/analytics — Pluggable Event Tracking ────────────────
/**
 * Create a pluggable analytics tracker.
 */
export function createTracker(config) {
    const queue = [];
    const batchSize = config.batchSize ?? 10;
    const handlers = {
        console: (event) => {
            const emoji = {
                prediction_viewed: '🔮',
                explanation_opened: '🧠',
                recommendation_clicked: '🎯',
                counterfactual_viewed: '🔄',
                trust_badge_hovered: '🛡️',
                feedback_submitted: '💬',
                causal_dag_viewed: '📊',
                attention_viewed: '👁️',
                timeline_viewed: '📈',
            };
            console.log(`${emoji[event.type] ?? '📌'} [yai] ${event.type}`, event.modelId ? `model:${event.modelId}` : '', event.metadata ? JSON.stringify(event.metadata) : '');
        },
        posthog: (event) => {
            // PostHog-compatible capture (works with posthog-js or posthog-node)
            if (typeof window !== 'undefined' && window.posthog) {
                window.posthog.capture(event.type, {
                    ...event.metadata,
                    modelId: event.modelId,
                    userId: event.userId,
                });
            }
        },
        custom: (event) => {
            config.customHandler?.(event);
        },
    };
    const handler = handlers[config.backend] ?? handlers.console;
    return {
        track(event) {
            const fullEvent = {
                ...event,
                timestamp: event.timestamp || new Date().toISOString(),
            };
            handler(fullEvent);
            queue.push(fullEvent);
            if (queue.length >= batchSize) {
                // In a real implementation, this would batch-send to the backend
                queue.length = 0;
            }
        },
        identify(userId, traits) {
            if (config.backend === 'posthog' && typeof window !== 'undefined' && window.posthog) {
                window.posthog.identify(userId, traits);
            }
            else {
                console.log(`[yai:analytics] identify: ${userId}`, traits ?? '');
            }
        },
        async flush() {
            if (queue.length > 0) {
                // Flush remaining events
                queue.length = 0;
            }
        },
    };
}
/**
 * All trackable event types.
 */
export const EVENT_TYPES = [
    'prediction_viewed',
    'explanation_opened',
    'recommendation_clicked',
    'counterfactual_viewed',
    'trust_badge_hovered',
    'feedback_submitted',
    'causal_dag_viewed',
    'attention_viewed',
    'timeline_viewed',
];
//# sourceMappingURL=index.js.map