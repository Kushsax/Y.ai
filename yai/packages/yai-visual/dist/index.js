// ─── @yai/visual — Attention Visualization ────────────────────
// BERTViz-inspired attention visualization for topic selection pipeline.
/**
 * Generate attention data for the topic selection pipeline.
 * Simulates multi-head attention weights showing how topics
 * are selected based on learner features.
 *
 * In a real deployment this would extract from a PyTorch model's
 * attention layers using hooks.
 */
export function generateTopicAttention(learnerFeatures, topicNames) {
    const featureNames = Object.keys(learnerFeatures);
    const featureValues = Object.values(learnerFeatures);
    const nFeatures = featureNames.length;
    const nTopics = topicNames.length;
    // Generate 4 attention heads × 2 layers
    const heads = [];
    for (let layer = 0; layer < 2; layer++) {
        for (let head = 0; head < 4; head++) {
            const weights = [];
            for (let i = 0; i < nFeatures; i++) {
                const row = [];
                let rowSum = 0;
                for (let j = 0; j < nTopics; j++) {
                    // Generate plausible attention weights based on feature values
                    const baseWeight = featureValues[i] * (0.5 + Math.sin(i * head + j * layer) * 0.3);
                    const noise = (pseudoRandom(i * 100 + j * 10 + head + layer * 1000) - 0.5) * 0.2;
                    const weight = Math.max(0, baseWeight + noise);
                    row.push(weight);
                    rowSum += weight;
                }
                // Normalize (softmax-like)
                if (rowSum > 0) {
                    for (let j = 0; j < nTopics; j++) {
                        row[j] = Math.round((row[j] / rowSum) * 10000) / 10000;
                    }
                }
                weights.push(row);
            }
            heads.push({
                headIndex: head,
                layerIndex: layer,
                weights,
                tokens: featureNames,
            });
        }
    }
    return {
        modelName: 'Topic Selection Transformer',
        heads,
        inputTokens: featureNames,
        outputTokens: topicNames,
    };
}
/**
 * Extract the most attended features for each topic.
 */
export function getTopAttendedFeatures(attentionData, topK = 3) {
    const result = {};
    // Average across all heads
    const nFeatures = attentionData.inputTokens.length;
    const nTopics = attentionData.outputTokens.length;
    const avgWeights = Array.from({ length: nFeatures }, () => new Array(nTopics).fill(0));
    const nHeads = attentionData.heads.length;
    for (const head of attentionData.heads) {
        for (let i = 0; i < nFeatures; i++) {
            for (let j = 0; j < nTopics; j++) {
                avgWeights[i][j] += (head.weights[i]?.[j] ?? 0) / nHeads;
            }
        }
    }
    for (let j = 0; j < nTopics; j++) {
        const topicName = attentionData.outputTokens[j];
        const featureWeights = attentionData.inputTokens.map((feat, i) => ({
            feature: feat,
            weight: Math.round(avgWeights[i][j] * 10000) / 10000,
        }));
        featureWeights.sort((a, b) => b.weight - a.weight);
        result[topicName] = featureWeights.slice(0, topK);
    }
    return result;
}
/**
 * Convert attention data to SVG-compatible format for rendering.
 */
export function attentionToSVGData(head, outputTokens) {
    const lines = [];
    let maxWeight = 0;
    for (let i = 0; i < head.weights.length; i++) {
        for (let j = 0; j < (head.weights[i]?.length ?? 0); j++) {
            const weight = head.weights[i][j];
            if (weight > 0.02) {
                lines.push({
                    fromIdx: i,
                    toIdx: j,
                    weight,
                    opacity: Math.min(1, weight * 3),
                });
                maxWeight = Math.max(maxWeight, weight);
            }
        }
    }
    return { lines, maxWeight };
}
// Deterministic pseudo-random for consistent demos
function pseudoRandom(seed) {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
}
//# sourceMappingURL=index.js.map