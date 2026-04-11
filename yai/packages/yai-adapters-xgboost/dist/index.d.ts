import type { YAIModel, FeatureDescriptor } from '@yai/core';
export interface XGBoostAdapterConfig {
    modelId: string;
    modelName: string;
    pythonEngineUrl: string;
    features: FeatureDescriptor[];
    targetName: string;
    weights?: Record<string, number>;
    baseValue?: number;
}
export declare function createXGBoostModel(config: XGBoostAdapterConfig): YAIModel;
//# sourceMappingURL=index.d.ts.map