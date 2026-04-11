// ─── YAI API Client ───────────────────────────────────────────
// Lightweight typed helper for calling the YAI API server.

const YAI_API = process.env.NEXT_PUBLIC_YAI_API_URL || 'http://localhost:3100';

async function yaiRequest<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${YAI_API}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`YAI API ${res.status}: ${await res.text()}`);
  return res.json() as Promise<T>;
}

// ─── Types ──────────────────────────────────────────────────

export interface TrustScore { score: number; label: 'High' | 'Medium' | 'Low'; fidelity: number; stability: number; completeness: number; }
export interface ExplanationResult {
  predictionId: string; shapValues: Record<string, number>; baseValue: number;
  prediction: number; top3Features: string[]; positiveDrivers: string[];
  negativeDrivers: string[]; trustScore: TrustScore;
}
export interface PredictionResult { predictionId: string; timestamp: string; value: number; confidence: number; modelId: string; }
export interface FeatureChange { from: number; to: number; delta: number; percentChange: number; }
export interface Counterfactual { changes: Record<string, FeatureChange>; newPrediction: number; distance: number; humanReadable: string[]; }
export interface CounterfactualResult { predictionId: string; originalPrediction: number; desiredRange: [number, number]; counterfactuals: Counterfactual[]; }
export interface ActionRecommendation { action: string; feature: string; currentValue: number; targetValue: number; estimatedImpact: number; priority: number; source: 'shap' | 'counterfactual' | 'causal'; confidence: number; }
export interface TimelineEntry { sessionId: string; timestamp: string; predictionId: string; top3Features: string[]; riskScore: number; consistencyScore: number; driftFlag: boolean; }
export interface TimelineResult { userId: string; entries: TimelineEntry[]; overallConsistency: number; driftEvents: number; }
export interface FeedbackRecord { feedbackId: string; userId: string; explanationId: string; rating: number; correctionText?: string; actedOnRecommendation: boolean; submittedAt: string; }
export interface CausalNode { id: string; label: string; x: number; y: number; isOutcome?: boolean; }
export interface CausalEdge { from: string; to: string; type: 'causal' | 'correlational'; effect: number; isSignificant: boolean; }
export interface CausalDAG { nodes: CausalNode[]; edges: CausalEdge[]; }
export interface AttentionHead { headIndex: number; layerIndex: number; weights: number[][]; tokens: string[]; }
export interface AttentionData { modelName: string; heads: AttentionHead[]; inputTokens: string[]; outputTokens: string[]; }

// ─── API Methods ────────────────────────────────────────────

export const yaiApi = {
  predict: (input?: Record<string, number>) =>
    yaiRequest<{ prediction: PredictionResult; explanation: ExplanationResult }>('/api/predict', { input }),

  explain: (input?: Record<string, number>, userId?: string) =>
    yaiRequest<ExplanationResult>('/api/explain', { input, userId }),

  counterfactual: (input?: Record<string, number>) =>
    yaiRequest<CounterfactualResult>('/api/counterfactual', { input }),

  recommend: (input?: Record<string, number>) =>
    yaiRequest<{ recommendations: ActionRecommendation[] }>('/api/recommend', { input }),

  timeline: (userId = 'demo-user') =>
    yaiRequest<TimelineResult>(`/api/timeline/${userId}`),

  feedback: {
    submit: (data: { explanationId: string; rating: number; correctionText?: string; actedOnRecommendation?: boolean }) =>
      yaiRequest<FeedbackRecord>('/api/feedback', data),
    list: () => yaiRequest<{ feedback: FeedbackRecord[]; stats: { total: number; avgRating: number; actedRate: number } }>('/api/feedback'),
  },

  causal: {
    dag: () => yaiRequest<CausalDAG>('/api/causal/dag'),
    effect: (treatment: string, outcome?: string) =>
      yaiRequest<{ treatment: string; outcome: string; estimatedEffect: number; pValue: number; isSignificant: boolean }>('/api/causal/effect', { treatment, outcome }),
    whatif: (interventions: Record<string, number>) =>
      yaiRequest<{ interventions: Record<string, number>; causalImpacts: Record<string, number>; totalRiskDelta: number }>('/api/causal/whatif', { interventions }),
  },

  attention: (input?: Record<string, number>) =>
    yaiRequest<{ attentionData: AttentionData; topFeatures: Record<string, { feature: string; weight: number }[]> }>('/api/attention', { input }),

  health: () => yaiRequest<{ status: string; models: unknown[]; timestamp: string }>('/api/health'),
};
