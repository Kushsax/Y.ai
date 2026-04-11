import type { ActionRecommendation, ExplanationResult, CounterfactualResult, CausalEffect, FeatureDescriptor } from './types.js';
/**
 * Derives prioritized actions from model outputs.
 *
 * Sources (merged & deduplicated):
 * 1. SHAP: top modifiable features with negative impact → improve them
 * 2. Counterfactual: minimal changes to flip prediction
 * 3. Causal: causal effects (higher confidence when available)
 */
export declare function generateRecommendations(explanation: ExplanationResult, input: Record<string, number>, features: FeatureDescriptor[], counterfactuals?: CounterfactualResult, causalEffects?: CausalEffect[]): ActionRecommendation[];
//# sourceMappingURL=recommend.d.ts.map