// ─── @yai/adapters-xgboost — XGBoost Model Adapter ────────────

import type { YAIModel, PredictionResult, ExplanationResult, ModelMetadata, FeatureDescriptor } from '@yai/core';
import { shapExplain, shapExplainLocal } from '@yai/shap';

export interface XGBoostAdapterConfig {
  modelId: string;
  modelName: string;
  pythonEngineUrl: string;
  features: FeatureDescriptor[];
  targetName: string;
  weights?: Record<string, number>;
  baseValue?: number;
}

export function createXGBoostModel(config: XGBoostAdapterConfig): YAIModel {
  return {
    id: config.modelId,
    name: config.modelName,
    type: 'classification',

    async predict(input: Record<string, number>): Promise<PredictionResult> {
      try {
        const res = await fetch(`${config.pythonEngineUrl}/predict`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ model_id: config.modelId, instance: input, framework: 'xgboost' }),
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
      try {
        return await shapExplain(
          { modelId: config.modelId, instance: input },
          { pythonEngineUrl: config.pythonEngineUrl }
        );
      } catch {
        return shapExplainLocal(input, config.weights ?? {}, config.baseValue ?? 0.5);
      }
    },

    metadata(): ModelMetadata {
      return {
        modelName: config.modelName,
        version: '1.0.0',
        features: config.features,
        targetName: config.targetName,
        framework: 'xgboost',
      };
    },
  };
}
