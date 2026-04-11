import type { CausalDAG, CausalEffect, WhatIfResult } from '@yai/core';
export declare const LEARNER_DAG: CausalDAG;
/**
 * Get the causal DAG (default learner DAG or custom).
 */
export declare function getDAG(): CausalDAG;
/**
 * Estimate causal effect via the Python DoWhy sidecar.
 */
export declare function estimateCausalEffect(treatment: string, outcome: string, config: {
    pythonEngineUrl: string;
}): Promise<CausalEffect>;
/**
 * Simulate what-if interventions.
 */
export declare function whatIf(interventions: Record<string, number>, config: {
    pythonEngineUrl: string;
}): Promise<WhatIfResult>;
export { estimateCausalEffect as effect, whatIf as simulate };
//# sourceMappingURL=index.d.ts.map