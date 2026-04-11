// ─── Model Registry ───────────────────────────────────────────
// Thread-safe in-memory registry for YAIModel instances.

import type { YAIModel, ModelMetadata } from './types.js';

class ModelRegistry {
  private models = new Map<string, YAIModel>();

  register(model: YAIModel): void {
    if (this.models.has(model.id)) {
      throw new Error(`Model "${model.id}" is already registered. Use a unique ID.`);
    }
    this.models.set(model.id, model);
  }

  get(modelId: string): YAIModel {
    const model = this.models.get(modelId);
    if (!model) {
      throw new Error(
        `Model "${modelId}" not found. Registered: [${[...this.models.keys()].join(', ')}]`
      );
    }
    return model;
  }

  has(modelId: string): boolean {
    return this.models.has(modelId);
  }

  list(): ModelMetadata[] {
    return [...this.models.values()].map((m) => m.metadata());
  }

  unregister(modelId: string): boolean {
    return this.models.delete(modelId);
  }

  clear(): void {
    this.models.clear();
  }
}

// Singleton
export const registry = new ModelRegistry();
