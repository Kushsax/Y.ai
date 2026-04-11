// ─── @yai/adapters-sklearn — Scikit-learn Model Adapter ───────
// Wraps a Python sklearn model (served via the sidecar) as a YAIModel.

import type { YAIModel, PredictionResult, ExplanationResult, ModelMetadata, FeatureDescriptor } from '@yai/core';
import { shapExplain, shapExplainLocal } from '@yai/shap';

export interface SklearnAdapterConfig {
  modelId: string;
  modelName: string;
  pythonEngineUrl: string;
  features: FeatureDescriptor[];
  targetName: string;
  weights?: Record<string, number>;
  baseValue?: number;
}

/**
 * Create a YAIModel adapter for a scikit-learn model.
 */
export function createSklearnModel(config: SklearnAdapterConfig): YAIModel {
  return {
    id: config.modelId,
    name: config.modelName,
    type: 'classification',

    async predict(input: Record<string, number>): Promise<PredictionResult> {
      try {
        const res = await fetch(`${config.pythonEngineUrl}/predict`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ model_id: config.modelId, instance: input }),
        });

        if (res.ok) {
          const data = await res.json() as any;
          return {
            predictionId: `pred_${Date.now().toString(36)}`,
            timestamp: new Date().toISOString(),
            value: data.prediction ?? data.dropout_risk ?? 0,
            probabilities: data.probabilities,
            confidence: data.confidence ?? 0.8,
            modelId: config.modelId,
          };
        }
      } catch {}

      // Fallback: local sigmoid-based prediction from weights
      const prediction = localPredict(input, config.weights ?? {}, config.baseValue ?? 0.5);
      return {
        predictionId: `pred_${Date.now().toString(36)}`,
        timestamp: new Date().toISOString(),
        value: prediction,
        confidence: 0.75,
        modelId: config.modelId,
      };
    },

    async explain(input: Record<string, number>): Promise<ExplanationResult> {
      try {
        return await shapExplain(
          { modelId: config.modelId, instance: input },
          { pythonEngineUrl: config.pythonEngineUrl }
        );
      } catch {
        // Local fallback
        return shapExplainLocal(
          input,
          config.weights ?? {},
          config.baseValue ?? 0.41
        );
      }
    },

    metadata(): ModelMetadata {
      return {
        modelName: config.modelName,
        version: '1.0.0',
        features: config.features,
        targetName: config.targetName,
        framework: 'sklearn',
      };
    },
  };
}

function localPredict(
  input: Record<string, number>,
  weights: Record<string, number>,
  baseValue: number
): number {
  let logit = baseValue;
  for (const [feat, weight] of Object.entries(weights)) {
    const val = input[feat] ?? 0;
    const norm = Number.isInteger(val) ? val / 50 : val;
    logit += weight * norm;
  }
  return 1 / (1 + Math.exp(-logit));
}
