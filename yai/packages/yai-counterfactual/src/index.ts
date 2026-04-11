// ─── @yai/counterfactual — DiCE-Based Counterfactual Engine ───
// Generates minimal, realistic input changes to flip a prediction.

import type { CounterfactualResult, Counterfactual, FeatureChange } from '@yai/core';

export interface CounterfactualOptions {
  modelId: string;
  instance: Record<string, number>;
  desiredRange?: [number, number];
  count?: number;
}

/**
 * Generate counterfactuals via the Python DiCE sidecar.
 */
export async function generateCounterfactuals(
  options: CounterfactualOptions,
  config: { pythonEngineUrl: string }
): Promise<CounterfactualResult> {
  const url = `${config.pythonEngineUrl}/counterfactual/generate`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model_id: options.modelId,
      instance: options.instance,
      desired_range: options.desiredRange ?? [0, 0.3],
      total_cfs: options.count ?? 3,
    }),
  });

  if (!res.ok) {
    throw new Error(`Counterfactual engine error: ${res.status}`);
  }

  const raw = await res.json() as { counterfactuals: Record<string, number>[]; prediction: number };

  return mapToCounterfactualResult(options.instance, raw.prediction, raw.counterfactuals);
}

/**
 * Compute counterfactuals locally using a heuristic search.
 * Used as a fallback when the Python sidecar is unavailable.
 */
export function generateCounterfactualsLocal(
  instance: Record<string, number>,
  shapValues: Record<string, number>,
  currentPrediction: number,
  targetPrediction: number
): CounterfactualResult {
  const gap = targetPrediction - currentPrediction;

  // Sort features by SHAP magnitude (most impactful first)
  const sorted = Object.entries(shapValues)
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));

  const counterfactuals: Counterfactual[] = [];

  // Generate 3 counterfactuals with varying aggressiveness
  for (const aggression of [0.8, 1.0, 1.3]) {
    const changes: Record<string, FeatureChange> = {};
    let remainingGap = gap;
    const humanReadable: string[] = [];

    for (const [feature, shapVal] of sorted) {
      if (Math.abs(remainingGap) < 0.01) break;

      const currentVal = instance[feature] ?? 0;
      // Move feature in direction that closes the gap
      const direction = gap < 0 ? (shapVal > 0 ? -1 : 1) : (shapVal < 0 ? -1 : 1);
      const stepSize = Math.abs(currentVal * 0.15 * aggression) || 1;
      const delta = direction * stepSize;
      const newVal = currentVal + delta;

      // Estimate impact
      const estimatedImpact = shapVal * (delta / (currentVal || 1)) * 0.5;
      remainingGap -= estimatedImpact;

      changes[feature] = {
        from: round(currentVal),
        to: round(newVal),
        delta: round(delta),
        percentChange: round((delta / (currentVal || 1)) * 100),
      };

      const label = feature.replace(/_/g, ' ');
      const verb = delta > 0 ? 'Increase' : 'Decrease';
      humanReadable.push(`${verb} ${label} from ${round(currentVal)} to ${round(newVal)}`);
    }

    const distance = Object.values(changes).reduce(
      (sum, c) => sum + Math.abs(c.percentChange), 0
    );

    counterfactuals.push({
      changes,
      newPrediction: round(targetPrediction + (remainingGap * 0.5)),
      distance: round(distance),
      humanReadable,
    });
  }

  return {
    predictionId: `pred_${Date.now().toString(36)}`,
    originalPrediction: currentPrediction,
    desiredRange: [targetPrediction - 0.1, targetPrediction + 0.1],
    counterfactuals,
  };
}

function mapToCounterfactualResult(
  original: Record<string, number>,
  originalPrediction: number,
  rawCFs: Record<string, number>[]
): CounterfactualResult {
  const counterfactuals: Counterfactual[] = rawCFs.map((cf) => {
    const changes: Record<string, FeatureChange> = {};
    const humanReadable: string[] = [];

    for (const [key, newVal] of Object.entries(cf)) {
      if (key === 'dropout_risk' || key === 'prediction') continue;
      const oldVal = original[key] ?? 0;
      if (Math.abs(newVal - oldVal) < 0.001) continue;

      const delta = newVal - oldVal;
      changes[key] = {
        from: round(oldVal),
        to: round(newVal),
        delta: round(delta),
        percentChange: round((delta / (oldVal || 1)) * 100),
      };

      const label = key.replace(/_/g, ' ');
      const verb = delta > 0 ? 'Increase' : 'Decrease';
      humanReadable.push(`${verb} ${label} by ${Math.abs(round(delta))}`);
    }

    const distance = Object.values(changes).reduce(
      (sum, c) => sum + Math.abs(c.percentChange), 0
    );

    return {
      changes,
      newPrediction: cf['dropout_risk'] ?? cf['prediction'] ?? 0,
      distance: round(distance),
      humanReadable,
    };
  });

  return {
    predictionId: `pred_${Date.now().toString(36)}`,
    originalPrediction,
    desiredRange: [0, 0.3],
    counterfactuals,
  };
}

function round(v: number): number {
  return Math.round(v * 10000) / 10000;
}

export { generateCounterfactuals as generate, generateCounterfactualsLocal as generateLocal };
