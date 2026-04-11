// ─── Trust Score Computation ──────────────────────────────────
// Computes fidelity, stability, and completeness metrics for an
// explanation, producing a composite trust score.

import type { ExplanationResult, TrustScore } from './types.js';

/**
 * Compute trust score from an explanation result.
 *
 * - **Fidelity**: how well the SHAP sum approximates the actual prediction.
 * - **Stability**: Jaccard similarity of top-3 features across perturbations.
 * - **Completeness**: fraction of prediction variance explained by top-K features.
 */
export function computeTrustScore(
  explanation: ExplanationResult,
  perturbationExplanations?: ExplanationResult[]
): TrustScore {
  const fidelity = computeFidelity(explanation);
  const stability = perturbationExplanations
    ? computeStability(explanation, perturbationExplanations)
    : estimateStabilityFromShap(explanation);
  const completeness = computeCompleteness(explanation);

  const score = 0.4 * fidelity + 0.35 * stability + 0.25 * completeness;
  const label: TrustScore['label'] =
    score >= 0.75 ? 'High' : score >= 0.5 ? 'Medium' : 'Low';

  return {
    score: round(score),
    label,
    fidelity: round(fidelity),
    stability: round(stability),
    completeness: round(completeness),
  };
}

/**
 * Fidelity: correlation between SHAP-reconstructed output and actual prediction.
 * Perfect fidelity = |baseValue + sum(shap) - prediction| / prediction is near 0.
 */
function computeFidelity(explanation: ExplanationResult): number {
  const shapSum = Object.values(explanation.shapValues).reduce((a, b) => a + b, 0);
  const reconstructed = explanation.baseValue + shapSum;
  const predAbs = Math.abs(explanation.prediction) || 1;
  const error = Math.abs(reconstructed - explanation.prediction) / predAbs;
  return Math.max(0, 1 - error);
}

/**
 * Stability: average Jaccard similarity of top-3 features vs perturbations.
 */
function computeStability(
  base: ExplanationResult,
  perturbations: ExplanationResult[]
): number {
  if (perturbations.length === 0) return 0.5;

  const baseSet = new Set(base.top3Features);
  let totalJaccard = 0;

  for (const p of perturbations) {
    const pSet = new Set(p.top3Features);
    const intersection = [...baseSet].filter((f) => pSet.has(f)).length;
    const union = new Set([...baseSet, ...pSet]).size;
    totalJaccard += union > 0 ? intersection / union : 1;
  }

  return totalJaccard / perturbations.length;
}

/**
 * Fallback stability estimate when perturbations aren't available.
 * Based on how separated the top-3 SHAP magnitudes are from the rest.
 */
function estimateStabilityFromShap(explanation: ExplanationResult): number {
  const sorted = Object.values(explanation.shapValues)
    .map(Math.abs)
    .sort((a, b) => b - a);

  if (sorted.length < 4) return 0.9;

  const top3Sum = sorted[0] + sorted[1] + sorted[2];
  const fourthAbs = sorted[3];
  const gap = top3Sum > 0 ? (sorted[2] - fourthAbs) / top3Sum : 0;

  // Large gap → high stability (top-3 are clearly distinct)
  return Math.min(1, 0.5 + gap * 2);
}

/**
 * Completeness: fraction of total |SHAP| captured by top-K features.
 */
function computeCompleteness(explanation: ExplanationResult, k = 5): number {
  const sorted = Object.values(explanation.shapValues)
    .map(Math.abs)
    .sort((a, b) => b - a);

  const total = sorted.reduce((a, b) => a + b, 0);
  if (total === 0) return 1;

  const topK = sorted.slice(0, k).reduce((a, b) => a + b, 0);
  return topK / total;
}

function round(v: number, precision = 4): number {
  return Math.round(v * 10 ** precision) / 10 ** precision;
}
