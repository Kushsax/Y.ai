import type { YAIModel, FeatureDescriptor } from '@yai/core';
export interface SklearnAdapterConfig {
    modelId: string;
    modelName: string;
    pythonEngineUrl: string;
    features: FeatureDescriptor[];
    targetName: string;
    weights?: Record<string, number>;
    baseValue?: number;
}
/**
 * Create a YAIModel adapter for a scikit-learn model.
 */
export declare function createSklearnModel(config: SklearnAdapterConfig): YAIModel;
//# sourceMappingURL=index.d.ts.map