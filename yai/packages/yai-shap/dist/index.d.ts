import type { ExplanationResult } from '@yai/core';
export interface ShapExplainOptions {
    modelId: string;
    instance: Record<string, number>;
}
/**
 * Call the Python SHAP engine and return a typed ExplanationResult.
 */
export declare function shapExplain(options: ShapExplainOptions, config: {
    pythonEngineUrl: string;
}): Promise<ExplanationResult>;
/**
 * Compute SHAP explanation locally using a mock/built-in model.
 * Used when the Python sidecar is unavailable.
 */
export declare function shapExplainLocal(input: Record<string, number>, weights: Record<string, number>, baseValue: number): ExplanationResult;
export { shapExplain as explain, shapExplainLocal as explainLocal };
//# sourceMappingURL=index.d.ts.map