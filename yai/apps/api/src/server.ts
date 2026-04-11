// ─── YAI API Server ───────────────────────────────────────────
// Fastify server using the @yai/core SDK for all endpoints.

import Fastify from 'fastify';
import cors from '@fastify/cors';
import { yai } from '@yai/core';
import { createSklearnModel } from '@yai/adapters-sklearn';
import { generateCounterfactualsLocal } from '@yai/counterfactual';
import { getDAG, estimateCausalEffect, whatIf } from '@yai/causal';
import { createTracker } from '@yai/analytics';
import { generateTopicAttention, getTopAttendedFeatures } from '@yai/visual';

const PORT = parseInt(process.env.YAI_API_PORT ?? '3100');
const PYTHON_URL = process.env.YAI_PYTHON_URL ?? 'http://localhost:8100';

// ─── Initialize SDK ─────────────────────────────────────────

yai.configure({
  pythonEngineUrl: PYTHON_URL,
  analyticsBackend: 'console',
  storeType: 'memory',
});

// Set up analytics
const tracker = createTracker({ backend: 'console' });
yai.analytics.setTracker(tracker);

// ─── Register Demo Model ────────────────────────────────────

const FEATURE_DEFS = [
  { name: 'avg_session_duration_min', type: 'continuous' as const, min: 0, max: 300, modifiable: true, description: 'Average session length' },
  { name: 'sessions_last_7_days', type: 'continuous' as const, min: 0, max: 14, modifiable: true, description: 'Study sessions this week' },
  { name: 'quiz_completion_rate', type: 'continuous' as const, min: 0, max: 1, modifiable: true, description: 'Quiz completion rate' },
  { name: 'avg_quiz_score', type: 'continuous' as const, min: 0, max: 100, modifiable: true, description: 'Average quiz score' },
  { name: 'streak_days', type: 'continuous' as const, min: 0, max: 365, modifiable: true, description: 'Daily study streak' },
  { name: 'topics_mastered', type: 'continuous' as const, min: 0, max: 500, modifiable: true, description: 'Topics mastered' },
  { name: 'help_requests_per_session', type: 'continuous' as const, min: 0, max: 50, modifiable: false, description: 'Help requests per session' },
  { name: 'video_rewatch_rate', type: 'continuous' as const, min: 0, max: 1, modifiable: false, description: 'Video rewatch rate' },
  { name: 'note_taking_frequency', type: 'continuous' as const, min: 0, max: 1, modifiable: true, description: 'Note-taking frequency' },
  { name: 'peer_interaction_score', type: 'continuous' as const, min: 0, max: 1, modifiable: true, description: 'Peer interaction score' },
  { name: 'concept_graph_density', type: 'continuous' as const, min: 0, max: 1, modifiable: false, description: 'Concept graph density' },
  { name: 'knowledge_gap_count', type: 'continuous' as const, min: 0, max: 200, modifiable: true, description: 'Knowledge gaps' },
  { name: 'youtube_watch_completion_rate', type: 'continuous' as const, min: 0, max: 1, modifiable: false, description: 'Video completion rate' },
  { name: 'content_diversity_score', type: 'continuous' as const, min: 0, max: 1, modifiable: true, description: 'Content diversity' },
];

const SHAP_WEIGHTS: Record<string, number> = {
  sessions_last_7_days: -0.28, avg_quiz_score: -0.19, knowledge_gap_count: 0.31,
  streak_days: -0.15, help_requests_per_session: 0.12, quiz_completion_rate: -0.18,
  topics_mastered: -0.10, video_rewatch_rate: 0.08, note_taking_frequency: -0.07,
  peer_interaction_score: -0.09, concept_graph_density: -0.14, youtube_watch_completion_rate: -0.06,
  content_diversity_score: -0.05, avg_session_duration_min: -0.04,
};

const dropoutModel = createSklearnModel({
  modelId: 'dropout-risk',
  modelName: 'Student Dropout Risk (GBT)',
  pythonEngineUrl: PYTHON_URL,
  features: FEATURE_DEFS,
  targetName: 'dropout_risk',
  weights: SHAP_WEIGHTS,
  baseValue: 0.41,
});

yai.registerModel(dropoutModel);

// ─── Default Learner Input ──────────────────────────────────

const DEFAULT_INPUT: Record<string, number> = {
  avg_session_duration_min: 45.2, sessions_last_7_days: 4, quiz_completion_rate: 0.72,
  avg_quiz_score: 68.5, streak_days: 7, topics_mastered: 23, help_requests_per_session: 2.1,
  video_rewatch_rate: 0.35, note_taking_frequency: 0.6, peer_interaction_score: 0.4,
  concept_graph_density: 0.31, knowledge_gap_count: 14, youtube_watch_completion_rate: 0.78,
  content_diversity_score: 0.55,
};

// ─── Server ─────────────────────────────────────────────────

const server = Fastify({ logger: true });
await server.register(cors, { origin: true });

// Health
server.get('/api/health', async () => ({
  status: 'ok',
  models: yai.listModels(),
  timestamp: new Date().toISOString(),
}));

// Predict
server.post<{ Body: { modelId?: string; input?: Record<string, number> } }>('/api/predict', async (req) => {
  const modelId = req.body.modelId ?? 'dropout-risk';
  const input = { ...DEFAULT_INPUT, ...(req.body.input ?? {}) };

  const prediction = await yai.predict(modelId, input);
  const explanation = await yai.explain(modelId, input, 'demo-user');

  yai.analytics.track({ type: 'prediction_viewed', modelId, metadata: { risk: prediction.value } });

  return { prediction, explanation };
});

// Explain
server.post<{ Body: { modelId?: string; input?: Record<string, number>; userId?: string } }>('/api/explain', async (req) => {
  const modelId = req.body.modelId ?? 'dropout-risk';
  const input = { ...DEFAULT_INPUT, ...(req.body.input ?? {}) };
  const userId = req.body.userId ?? 'demo-user';

  return yai.explain(modelId, input, userId);
});

// Counterfactual
server.post<{ Body: { modelId?: string; input?: Record<string, number>; desiredRange?: [number, number] } }>('/api/counterfactual', async (req) => {
  const modelId = req.body.modelId ?? 'dropout-risk';
  const input = { ...DEFAULT_INPUT, ...(req.body.input ?? {}) };

  try {
    return await yai.counterfactual(modelId, input, {
      desiredRange: req.body.desiredRange ?? [0, 0.3],
    });
  } catch {
    // Fallback to local
    const explanation = await yai.explain(modelId, input);
    return generateCounterfactualsLocal(input, explanation.shapValues, explanation.prediction, 0.25);
  }
});

// Recommend (dynamic, model-derived)
server.post<{ Body: { modelId?: string; input?: Record<string, number> } }>('/api/recommend', async (req) => {
  const modelId = req.body.modelId ?? 'dropout-risk';
  const input = { ...DEFAULT_INPUT, ...(req.body.input ?? {}) };

  let counterfactuals;
  try {
    counterfactuals = await yai.counterfactual(modelId, input);
  } catch {
    const explanation = await yai.explain(modelId, input);
    counterfactuals = generateCounterfactualsLocal(input, explanation.shapValues, explanation.prediction, 0.25);
  }

  const recommendations = await yai.recommend(modelId, input, { counterfactuals });
  yai.analytics.track({ type: 'recommendation_clicked', modelId, metadata: { count: recommendations.length } });
  return { recommendations };
});

// Timeline
server.get<{ Params: { userId: string } }>('/api/timeline/:userId', async (req) => {
  yai.analytics.track({ type: 'timeline_viewed', userId: req.params.userId });
  return yai.timeline(req.params.userId);
});

// Feedback
server.post<{ Body: { userId?: string; explanationId: string; rating: number; correctionText?: string; actedOnRecommendation?: boolean } }>('/api/feedback', async (req) => {
  return yai.feedback.submit(req.body.userId ?? 'demo-user', {
    explanationId: req.body.explanationId,
    rating: req.body.rating,
    correctionText: req.body.correctionText,
    actedOnRecommendation: req.body.actedOnRecommendation ?? false,
  });
});

server.get('/api/feedback', async () => {
  return { feedback: yai.feedback.list(), stats: yai.feedback.stats() };
});

// Causal DAG
server.get('/api/causal/dag', async () => {
  yai.analytics.track({ type: 'causal_dag_viewed' });
  return getDAG();
});

// Causal Effect
server.post<{ Body: { treatment: string; outcome?: string } }>('/api/causal/effect', async (req) => {
  return estimateCausalEffect(req.body.treatment, req.body.outcome ?? 'dropout_risk', { pythonEngineUrl: PYTHON_URL });
});

// Causal What-If
server.post<{ Body: { interventions: Record<string, number> } }>('/api/causal/whatif', async (req) => {
  return whatIf(req.body.interventions, { pythonEngineUrl: PYTHON_URL });
});

// Attention Visualization
server.post<{ Body: { input?: Record<string, number> } }>('/api/attention', async (req) => {
  const input = { ...DEFAULT_INPUT, ...(req.body.input ?? {}) };
  const topics = [
    'Calculus', 'Linear Algebra', 'Probability', 'Python', 'ML Basics',
    'Deep Learning', 'NLP', 'Computer Vision', 'RL', 'Graph Networks',
  ];

  const attentionData = generateTopicAttention(input, topics);
  const topFeatures = getTopAttendedFeatures(attentionData);
  yai.analytics.track({ type: 'attention_viewed' });
  return { attentionData, topFeatures };
});

// Models list
server.get('/api/models', async () => yai.listModels());

// ─── Seed Timeline Data ─────────────────────────────────────

async function seedTimeline() {
  const userId = 'demo-user';
  const sessions = [
    { sessions_last_7_days: 3, avg_quiz_score: 62, knowledge_gap_count: 18 },
    { sessions_last_7_days: 4, avg_quiz_score: 65, knowledge_gap_count: 16 },
    { sessions_last_7_days: 5, avg_quiz_score: 68, knowledge_gap_count: 14 },
    { sessions_last_7_days: 4, avg_quiz_score: 70, knowledge_gap_count: 12 },
    { sessions_last_7_days: 6, avg_quiz_score: 72, knowledge_gap_count: 10 },
    { sessions_last_7_days: 5, avg_quiz_score: 75, knowledge_gap_count: 8 },
    { sessions_last_7_days: 7, avg_quiz_score: 78, knowledge_gap_count: 6 },
    { sessions_last_7_days: 6, avg_quiz_score: 80, knowledge_gap_count: 5 },
  ];

  for (const session of sessions) {
    const input = { ...DEFAULT_INPUT, ...session };
    await yai.explain('dropout-risk', input, userId);
  }
}

// ─── Start ──────────────────────────────────────────────────

await seedTimeline();

await server.listen({ port: PORT, host: '0.0.0.0' });
console.log(`\n  🧠 YAI API running at http://localhost:${PORT}\n`);
