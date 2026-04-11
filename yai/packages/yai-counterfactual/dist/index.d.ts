import type { CounterfactualResult } from '@yai/core';
export interface CounterfactualOptions {
    modelId: string;
    instance: Record<string, number>;
    desiredRange?: [number, number];
    count?: number;
}
/**
 * Generate counterfactuals via the Python DiCE sidecar.
 */
export declare function generateCounterfactuals(options: CounterfactualOptions, config: {
    pythonEngineUrl: string;
}): Promise<CounterfactualResult>;
/**
 * Compute counterfactuals locally using a heuristic search.
 * Used as a fallback when the Python sidecar is unavailable.
 */
export declare function generateCounterfactualsLocal(instance: Record<string, number>, shapValues: Record<string, number>, currentPrediction: number, targetPrediction: number): CounterfactualResult;
export { generateCounterfactuals as generate, generateCounterfactualsLocal as generateLocal };
//# sourceMappingURL=index.d.ts.map