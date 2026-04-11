// ─── @yai/shap — SHAP Explainability Engine ───────────────────
// Wraps the Python SHAP sidecar and produces ExplanationResult.

import type { ExplanationResult, YAIConfig } from '@yai/core';

export interface ShapExplainOptions {
  modelId: string;
  instance: Record<string, number>;
}

/**
 * Call the Python SHAP engine and return a typed ExplanationResult.
 */
export async function shapExplain(
  options: ShapExplainOptions,
  config: { pythonEngineUrl: string }
): Promise<ExplanationResult> {
  const url = `${config.pythonEngineUrl}/shap/explain`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model_id: options.modelId,
      instance: options.instance,
    }),
  });

  if (!res.ok) {
    throw new Error(`SHAP engine error: ${res.status} ${await res.text()}`);
  }

  const raw = await res.json() as {
    base_value: number;
    shap_values: Record<string, number>;
    prediction: number;
  };

  // Sort by absolute magnitude
  const sorted = Object.entries(raw.shap_values).sort(
    (a, b) => Math.abs(b[1]) - Math.abs(a[1])
  );

  const top3 = sorted.slice(0, 3).map(([k]) => k);

  return {
    predictionId: `pred_${Date.now().toString(36)}`,
    shapValues: raw.shap_values,
    baseValue: raw.base_value,
    prediction: raw.prediction,
    top3Features: top3,
    positiveDrivers: sorted.filter(([, v]) => v > 0).map(([k]) => k).slice(0, 5),
    negativeDrivers: sorted.filter(([, v]) => v < 0).map(([k]) => k).slice(0, 5),
    trustScore: { score: 0, label: 'Medium', fidelity: 0, stability: 0, completeness: 0 },
    conceptScores: undefined,
  };
}

/**
 * Compute SHAP explanation locally using a mock/built-in model.
 * Used when the Python sidecar is unavailable.
 */
export function shapExplainLocal(
  input: Record<string, number>,
  weights: Record<string, number>,
  baseValue: number
): ExplanationResult {
  const shapValues: Record<string, number> = {};

  for (const [feature, weight] of Object.entries(weights)) {
    const val = input[feature] ?? 0;
    const normalized = typeof val === 'number'
      ? (Number.isInteger(val) ? (val / 50 - 0.5) * 2 : (val - 0.5) * 2)
      : 0;
    shapValues[feature] = Math.round(weight * normalized * 10000) / 10000;
  }

  const sorted = Object.entries(shapValues).sort(
    (a, b) => Math.abs(b[1]) - Math.abs(a[1])
  );

  const shapSum = Object.values(shapValues).reduce((a, b) => a + b, 0);
  const prediction = baseValue + shapSum;

  return {
    predictionId: `pred_${Date.now().toString(36)}`,
    shapValues,
    baseValue,
    prediction,
    top3Features: sorted.slice(0, 3).map(([k]) => k),
    positiveDrivers: sorted.filter(([, v]) => v > 0).map(([k]) => k).slice(0, 5),
    negativeDrivers: sorted.filter(([, v]) => v < 0).map(([k]) => k).slice(0, 5),
    trustScore: { score: 0, label: 'Medium', fidelity: 0, stability: 0, completeness: 0 },
  };
}

export { shapExplain as explain, shapExplainLocal as explainLocal };
