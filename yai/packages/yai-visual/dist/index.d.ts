import type { AttentionData, AttentionHead } from '@yai/core';
/**
 * Generate attention data for the topic selection pipeline.
 * Simulates multi-head attention weights showing how topics
 * are selected based on learner features.
 *
 * In a real deployment this would extract from a PyTorch model's
 * attention layers using hooks.
 */
export declare function generateTopicAttention(learnerFeatures: Record<string, number>, topicNames: string[]): AttentionData;
/**
 * Extract the most attended features for each topic.
 */
export declare function getTopAttendedFeatures(attentionData: AttentionData, topK?: number): Record<string, {
    feature: string;
    weight: number;
}[]>;
/**
 * Convert attention data to SVG-compatible format for rendering.
 */
export declare function attentionToSVGData(head: AttentionHead, outputTokens: string[]): {
    lines: {
        fromIdx: number;
        toIdx: number;
        weight: number;
        opacity: number;
    }[];
    maxWeight: number;
};
export type { AttentionData, AttentionHead } from '@yai/core';
//# sourceMappingURL=index.d.ts.map