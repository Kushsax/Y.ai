// ─── Action Recommendation Engine ─────────────────────────────
// Generates prioritized, model-derived action recommendations.
// NOT hardcoded — built from SHAP values, counterfactuals, and
// optional causal effects.
const FEATURE_LABELS = {
    sessions_last_7_days: 'study sessions per week',
    avg_quiz_score: 'average quiz score',
    knowledge_gap_count: 'knowledge gaps',
    streak_days: 'daily streak',
    quiz_completion_rate: 'quiz completion rate',
    topics_mastered: 'topics mastered',
    help_requests_per_session: 'help requests per session',
    video_rewatch_rate: 'video rewatch rate',
    note_taking_frequency: 'note-taking frequency',
    peer_interaction_score: 'peer interaction',
    concept_graph_density: 'concept mastery density',
    youtube_watch_completion_rate: 'video completion rate',
    content_diversity_score: 'content diversity',
    avg_session_duration_min: 'session duration (min)',
};
/**
 * Derives prioritized actions from model outputs.
 *
 * Sources (merged & deduplicated):
 * 1. SHAP: top modifiable features with negative impact → improve them
 * 2. Counterfactual: minimal changes to flip prediction
 * 3. Causal: causal effects (higher confidence when available)
 */
export function generateRecommendations(explanation, input, features, counterfactuals, causalEffects) {
    const recommendations = [];
    const seen = new Set();
    // Determine which features are modifiable
    const modifiableSet = new Set(features.filter((f) => f.modifiable !== false).map((f) => f.name));
    const featureMap = new Map(features.map((f) => [f.name, f]));
    // ─── 1. From SHAP Values ───────────────────────────────────
    const shapEntries = Object.entries(explanation.shapValues)
        .filter(([feat]) => modifiableSet.has(feat))
        .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
    for (const [feature, shapValue] of shapEntries.slice(0, 5)) {
        if (seen.has(feature))
            continue;
        seen.add(feature);
        const desc = featureMap.get(feature);
        const currentVal = input[feature] ?? 0;
        const isHarmful = shapValue > 0; // positive SHAP → increases risk
        // Suggest moving the feature in the direction that reduces risk
        const direction = isHarmful ? -1 : 1;
        const stepSize = computeStepSize(feature, currentVal, desc);
        const targetValue = currentVal + direction * stepSize;
        const label = FEATURE_LABELS[feature] ?? feature.replace(/_/g, ' ');
        const impactEstimate = Math.abs(shapValue) * 0.15; // rough linear approximation
        recommendations.push({
            action: formatAction(label, currentVal, targetValue, direction),
            feature,
            currentValue: currentVal,
            targetValue: round(targetValue),
            estimatedImpact: round(impactEstimate),
            priority: 0, // will be set later
            source: 'shap',
            confidence: explanation.trustScore.fidelity,
        });
    }
    // ─── 2. From Counterfactuals ────────────────────────────────
    if (counterfactuals && counterfactuals.counterfactuals.length > 0) {
        // Use the closest counterfactual (smallest distance)
        const closest = counterfactuals.counterfactuals
            .slice()
            .sort((a, b) => a.distance - b.distance)[0];
        for (const [feature, change] of Object.entries(closest.changes)) {
            if (!modifiableSet.has(feature) || seen.has(feature))
                continue;
            seen.add(feature);
            const label = FEATURE_LABELS[feature] ?? feature.replace(/_/g, ' ');
            const impactEstimate = Math.abs(counterfactuals.originalPrediction - closest.newPrediction) / Object.keys(closest.changes).length;
            recommendations.push({
                action: formatAction(label, change.from, change.to, change.delta > 0 ? 1 : -1),
                feature,
                currentValue: change.from,
                targetValue: change.to,
                estimatedImpact: round(impactEstimate),
                priority: 0,
                source: 'counterfactual',
                confidence: 0.85,
            });
        }
    }
    // ─── 3. From Causal Effects ─────────────────────────────────
    if (causalEffects) {
        for (const effect of causalEffects) {
            const feature = effect.treatment;
            if (!modifiableSet.has(feature) || seen.has(feature))
                continue;
            if (!effect.isSignificant)
                continue;
            seen.add(feature);
            const currentVal = input[feature] ?? 0;
            const direction = effect.estimatedEffect < 0 ? 1 : -1; // negative effect on risk = good
            const stepSize = computeStepSize(feature, currentVal, featureMap.get(feature));
            const targetValue = currentVal + direction * stepSize;
            const label = FEATURE_LABELS[feature] ?? feature.replace(/_/g, ' ');
            recommendations.push({
                action: formatAction(label, currentVal, targetValue, direction),
                feature,
                currentValue: currentVal,
                targetValue: round(targetValue),
                estimatedImpact: round(Math.abs(effect.estimatedEffect) * stepSize * 0.1),
                priority: 0,
                source: 'causal',
                confidence: effect.pValue ? 1 - effect.pValue : 0.7,
            });
        }
    }
    // ─── Sort by impact and assign priorities ──────────────────
    recommendations.sort((a, b) => b.estimatedImpact - a.estimatedImpact);
    recommendations.forEach((r, i) => {
        r.priority = i + 1;
    });
    return recommendations.slice(0, 7);
}
function computeStepSize(feature, currentValue, desc) {
    if (desc?.max !== undefined && desc?.min !== undefined) {
        return (desc.max - desc.min) * 0.15; // 15% of range
    }
    // Heuristic: 20% of current value or 1, whichever is larger
    return Math.max(Math.abs(currentValue * 0.2), 1);
}
function formatAction(label, from, to, direction) {
    const verb = direction > 0 ? 'Increase' : 'Decrease';
    const delta = Math.abs(to - from);
    if (Number.isInteger(from) && Number.isInteger(to)) {
        return `${verb} ${label} by ${Math.round(delta)} (${Math.round(from)} → ${Math.round(to)})`;
    }
    return `${verb} ${label} by ${delta.toFixed(1)} (${from.toFixed(1)} → ${to.toFixed(1)})`;
}
function round(v) {
    return Math.round(v * 10000) / 10000;
}
//# sourceMappingURL=recommend.js.map