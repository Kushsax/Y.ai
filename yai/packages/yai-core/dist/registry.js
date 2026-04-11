// ─── Model Registry ───────────────────────────────────────────
// Thread-safe in-memory registry for YAIModel instances.
class ModelRegistry {
    models = new Map();
    register(model) {
        if (this.models.has(model.id)) {
            throw new Error(`Model "${model.id}" is already registered. Use a unique ID.`);
        }
        this.models.set(model.id, model);
    }
    get(modelId) {
        const model = this.models.get(modelId);
        if (!model) {
            throw new Error(`Model "${modelId}" not found. Registered: [${[...this.models.keys()].join(', ')}]`);
        }
        return model;
    }
    has(modelId) {
        return this.models.has(modelId);
    }
    list() {
        return [...this.models.values()].map((m) => m.metadata());
    }
    unregister(modelId) {
        return this.models.delete(modelId);
    }
    clear() {
        this.models.clear();
    }
}
// Singleton
export const registry = new ModelRegistry();
//# sourceMappingURL=registry.js.map