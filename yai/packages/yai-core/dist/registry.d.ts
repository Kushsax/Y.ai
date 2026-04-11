import type { YAIModel, ModelMetadata } from './types.js';
declare class ModelRegistry {
    private models;
    register(model: YAIModel): void;
    get(modelId: string): YAIModel;
    has(modelId: string): boolean;
    list(): ModelMetadata[];
    unregister(modelId: string): boolean;
    clear(): void;
}
export declare const registry: ModelRegistry;
export {};
//# sourceMappingURL=registry.d.ts.map