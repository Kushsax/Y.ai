import type { ExplanationResult, TrustScore } from './types.js';
/**
 * Compute trust score from an explanation result.
 *
 * - **Fidelity**: how well the SHAP sum approximates the actual prediction.
 * - **Stability**: Jaccard similarity of top-3 features across perturbations.
 * - **Completeness**: fraction of prediction variance explained by top-K features.
 */
export declare function computeTrustScore(explanation: ExplanationResult, perturbationExplanations?: ExplanationResult[]): TrustScore;
//# sourceMappingURL=trust.d.ts.map