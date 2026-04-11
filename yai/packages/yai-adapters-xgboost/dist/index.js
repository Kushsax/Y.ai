// ─── @yai/adapters-xgboost — XGBoost Model Adapter ────────────
import { shapExplain, shapExplainLocal } from '@yai/shap';
export function createXGBoostModel(config) {
    return {
        id: config.modelId,
        name: config.modelName,
        type: 'classification',
        async predict(input) {
            try {
                const res = await fetch(`${config.pythonEngineUrl}/predict`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ model_id: config.modelId, instance: input, framework: 'xgboost' }),
                });
                if (res.ok) {
                    const data = await res.json();
                    return {
                        predictionId: `pred_${Date.now().toString(36)}`,
                        timestamp: new Date().toISOString(),
                        value: data.prediction ?? 0,
                        probabilities: data.probabilities,
                        confidence: data.confidence ?? 0.8,
                        modelId: config.modelId,
                    };
                }
            }
            catch { }
            return {
                predictionId: `pred_${Date.now().toString(36)}`,
                timestamp: new Date().toISOString(),
                value: 0.5,
                confidence: 0.5,
                modelId: config.modelId,
            };
        },
        async explain(input) {
            try {
                return await shapExplain({ modelId: config.modelId, instance: input }, { pythonEngineUrl: config.pythonEngineUrl });
            }
            catch {
                return shapExplainLocal(input, config.weights ?? {}, config.baseValue ?? 0.5);
            }
        },
        metadata() {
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
//# sourceMappingURL=index.js.map