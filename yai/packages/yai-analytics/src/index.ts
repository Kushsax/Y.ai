// ─── @yai/analytics — Pluggable Event Tracking ────────────────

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
export function createTracker(config: AnalyticsConfig): AnalyticsTracker {
  const queue: AnalyticsEvent[] = [];
  const batchSize = config.batchSize ?? 10;

  const handlers: Record<string, (event: AnalyticsEvent) => void> = {
    console: (event) => {
      const emoji: Record<string, string> = {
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
      console.log(
        `${emoji[event.type] ?? '📌'} [yai] ${event.type}`,
        event.modelId ? `model:${event.modelId}` : '',
        event.metadata ? JSON.stringify(event.metadata) : ''
      );
    },

    posthog: (event) => {
      // PostHog-compatible capture (works with posthog-js or posthog-node)
      if (typeof window !== 'undefined' && (window as any).posthog) {
        (window as any).posthog.capture(event.type, {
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
    track(event: AnalyticsEvent) {
      const fullEvent: AnalyticsEvent = {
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

    identify(userId: string, traits?: Record<string, unknown>) {
      if (config.backend === 'posthog' && typeof window !== 'undefined' && (window as any).posthog) {
        (window as any).posthog.identify(userId, traits);
      } else {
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
export const EVENT_TYPES: AnalyticsEventType[] = [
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

export type { AnalyticsEvent, AnalyticsTracker, AnalyticsEventType } from '@yai/core';
