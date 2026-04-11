// ─── @yai/adapters-pytorch — PyTorch Model Adapter ────────────
// Includes attention weight extraction for use with @yai/visual.

import type { YAIModel, PredictionResult, ExplanationResult, ModelMetadata, FeatureDescriptor, AttentionData } from '@yai/core';
import { shapExplainLocal } from '@yai/shap';

export interface PyTorchAdapterConfig {
  modelId: string;
  modelName: string;
  pythonEngineUrl: string;
  features: FeatureDescriptor[];
  targetName: string;
  weights?: Record<string, number>;
  baseValue?: number;
}

export function createPyTorchModel(config: PyTorchAdapterConfig): YAIModel {
  return {
    id: config.modelId,
    name: config.modelName,
    type: 'classification',

    async predict(input: Record<string, number>): Promise<PredictionResult> {
      try {
        const res = await fetch(`${config.pythonEngineUrl}/predict`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ model_id: config.modelId, instance: input, framework: 'pytorch' }),
        });
        if (res.ok) {
          const data = await res.json() as any;
          return {
            predictionId: `pred_${Date.now().toString(36)}`,
            timestamp: new Date().toISOString(),
            value: data.prediction ?? 0,
            probabilities: data.probabilities,
            confidence: data.confidence ?? 0.8,
            modelId: config.modelId,
          };
        }
      } catch {}

      return {
        predictionId: `pred_${Date.now().toString(36)}`,
        timestamp: new Date().toISOString(),
        value: 0.5,
        confidence: 0.5,
        modelId: config.modelId,
      };
    },

    async explain(input: Record<string, number>): Promise<ExplanationResult> {
      return shapExplainLocal(input, config.weights ?? {}, config.baseValue ?? 0.5);
    },

    metadata(): ModelMetadata {
      return {
        modelName: config.modelName,
        version: '1.0.0',
        features: config.features,
        targetName: config.targetName,
        framework: 'pytorch',
      };
    },
  };
}

/**
 * Extract attention weights from a PyTorch model via the sidecar.
 */
export async function extractAttention(
  modelId: string,
  input: Record<string, number>,
  pythonEngineUrl: string
): Promise<AttentionData | null> {
  try {
    const res = await fetch(`${pythonEngineUrl}/attention/extract`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model_id: modelId, instance: input }),
    });
    if (res.ok) return await res.json() as AttentionData;
  } catch {}
  return null;
}
