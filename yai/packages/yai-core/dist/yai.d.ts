import type { YAIModel, YAIConfig, PredictionResult, ExplanationResult, CounterfactualResult, ActionRecommendation, TimelineResult, FeedbackSubmission, FeedbackRecord, TrustScore, AnalyticsEvent, AnalyticsTracker, CausalEffect } from './types.js';
export declare const yai: {
    configure(userConfig: Partial<YAIConfig>): void;
    getConfig(): YAIConfig;
    registerModel(model: YAIModel): void;
    getModel(modelId: string): YAIModel;
    listModels(): import("./types.js").ModelMetadata[];
    predict(modelId: string, input: Record<string, number>): Promise<PredictionResult>;
    explain(modelId: string, input: Record<string, number>, userId?: string): Promise<ExplanationResult>;
    counterfactual(modelId: string, input: Record<string, number>, options?: {
        desiredRange?: [number, number];
        count?: number;
    }): Promise<CounterfactualResult>;
    recommend(modelId: string, input: Record<string, number>, options?: {
        counterfactuals?: CounterfactualResult;
        causalEffects?: CausalEffect[];
    }): Promise<ActionRecommendation[]>;
    timeline(userId: string): TimelineResult;
    trustScore(explanation: ExplanationResult): TrustScore;
    feedback: {
        submit(userId: string, submission: FeedbackSubmission): FeedbackRecord;
        list(userId?: string, limit?: number): FeedbackRecord[];
        stats(): {
            total: number;
            avgRating: number;
            actedRate: number;
        };
    };
    analytics: {
        track(event: Omit<AnalyticsEvent, "timestamp">): void;
        identify(userId: string, traits?: Record<string, unknown>): void;
        flush(): Promise<void>;
        setTracker(tracker: AnalyticsTracker): void;
    };
};
//# sourceMappingURL=yai.d.ts.map