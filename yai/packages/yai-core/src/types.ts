// ─── YAI Core Type System ─────────────────────────────────────
// Every type used across the SDK is defined here.

// ─── Model Interface ──────────────────────────────────────────

export interface YAIModel {
  id: string;
  name: string;
  type: 'classification' | 'regression' | 'ranking' | 'custom';
  predict(input: Record<string, number>): Promise<PredictionResult>;
  predictProba?(input: Record<string, number>): Promise<number[]>;
  explain(input: Record<string, number>): Promise<ExplanationResult>;
  metadata(): ModelMetadata;
}

export interface ModelMetadata {
  modelName: string;
  version: string;
  features: FeatureDescriptor[];
  targetName: string;
  framework: 'sklearn' | 'xgboost' | 'pytorch' | 'custom';
  description?: string;
}

export interface FeatureDescriptor {
  name: string;
  type: 'continuous' | 'categorical';
  min?: number;
  max?: number;
  description?: string;
  modifiable?: boolean; // Can this feature be changed by an action?
}

// ─── Prediction ───────────────────────────────────────────────

export interface PredictionResult {
  predictionId: string;
  timestamp: string;
  value: number;
  probabilities?: number[];
  confidence: number;
  modelId: string;
}

// ─── Explanation ──────────────────────────────────────────────

export interface ExplanationResult {
  predictionId: string;
  shapValues: Record<string, number>;
  baseValue: number;
  prediction: number;
  top3Features: string[];
  positiveDrivers: string[];
  negativeDrivers: string[];
  trustScore: TrustScore;
  conceptScores?: Record<string, number>;
}

export interface TrustScore {
  score: number;
  label: 'High' | 'Medium' | 'Low';
  fidelity: number;
  stability: number;
  completeness: number;
}

// ─── Counterfactual ───────────────────────────────────────────

export interface CounterfactualResult {
  predictionId: string;
  originalPrediction: number;
  desiredRange: [number, number];
  counterfactuals: Counterfactual[];
}

export interface Counterfactual {
  changes: Record<string, FeatureChange>;
  newPrediction: number;
  distance: number;
  humanReadable: string[];
}

export interface FeatureChange {
  from: number;
  to: number;
  delta: number;
  percentChange: number;
}

// ─── Action Recommendations ───────────────────────────────────

export interface ActionRecommendation {
  action: string;
  feature: string;
  currentValue: number;
  targetValue: number;
  estimatedImpact: number; // probability delta
  priority: number;
  source: 'shap' | 'counterfactual' | 'causal';
  confidence: number;
}

// ─── Causal ───────────────────────────────────────────────────

export interface CausalEdge {
  from: string;
  to: string;
  type: 'causal' | 'correlational' | 'uncertain';
  effect: number;
  pValue?: number;
  isSignificant: boolean;
}

export interface CausalDAG {
  nodes: CausalNode[];
  edges: CausalEdge[];
}

export interface CausalNode {
  id: string;
  label: string;
  x: number;
  y: number;
  isOutcome?: boolean;
}

export interface CausalEffect {
  treatment: string;
  outcome: string;
  estimatedEffect: number;
  pValue?: number;
  isSignificant: boolean;
}

export interface WhatIfResult {
  interventions: Record<string, number>;
  causalImpacts: Record<string, number>;
  totalRiskDelta: number;
}

// ─── Timeline & Consistency ───────────────────────────────────

export interface TimelineEntry {
  sessionId: string;
  timestamp: string;
  predictionId: string;
  top3Features: string[];
  riskScore: number;
  consistencyScore: number;
  driftFlag: boolean;
}

export interface TimelineResult {
  userId: string;
  entries: TimelineEntry[];
  overallConsistency: number;
  driftEvents: number;
}

// ─── Feedback ─────────────────────────────────────────────────

export interface FeedbackSubmission {
  explanationId: string;
  rating: number; // 1-5
  correctionText?: string;
  actedOnRecommendation: boolean;
}

export interface FeedbackRecord extends FeedbackSubmission {
  feedbackId: string;
  userId: string;
  submittedAt: string;
}

// ─── Analytics ────────────────────────────────────────────────

export type AnalyticsEventType =
  | 'prediction_viewed'
  | 'explanation_opened'
  | 'recommendation_clicked'
  | 'counterfactual_viewed'
  | 'trust_badge_hovered'
  | 'feedback_submitted'
  | 'causal_dag_viewed'
  | 'attention_viewed'
  | 'timeline_viewed';

export interface AnalyticsEvent {
  type: AnalyticsEventType;
  timestamp: string;
  userId?: string;
  modelId?: string;
  metadata?: Record<string, unknown>;
}

export interface AnalyticsTracker {
  track(event: AnalyticsEvent): void;
  identify(userId: string, traits?: Record<string, unknown>): void;
  flush(): Promise<void>;
}

// ─── Attention Visualization ──────────────────────────────────

export interface AttentionHead {
  headIndex: number;
  layerIndex: number;
  weights: number[][];
  tokens: string[];
}

export interface AttentionData {
  modelName: string;
  heads: AttentionHead[];
  inputTokens: string[];
  outputTokens: string[];
}

// ─── SDK Config ───────────────────────────────────────────────

export interface YAIConfig {
  pythonEngineUrl: string;
  analyticsBackend: 'console' | 'posthog' | 'custom';
  posthogApiKey?: string;
  analyticsCallback?: (event: AnalyticsEvent) => void;
  storeType: 'memory' | 'file';
  storePath?: string;
}
