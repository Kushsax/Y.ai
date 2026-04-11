import type { YAIModel, FeatureDescriptor, AttentionData } from '@yai/core';
export interface PyTorchAdapterConfig {
    modelId: string;
    modelName: string;
    pythonEngineUrl: string;
    features: FeatureDescriptor[];
    targetName: string;
    weights?: Record<string, number>;
    baseValue?: number;
}
export declare function createPyTorchModel(config: PyTorchAdapterConfig): YAIModel;
/**
 * Extract attention weights from a PyTorch model via the sidecar.
 */
export declare function extractAttention(modelId: string, input: Record<string, number>, pythonEngineUrl: string): Promise<AttentionData | null>;
//# sourceMappingURL=index.d.ts.map