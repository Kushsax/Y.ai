// ─── @yai/causal — Causal Inference Layer ─────────────────────
// DAG definition, do-calculus proxy, and what-if analysis.
// ─── Default Learner Causal DAG ──────────────────────────────
// Ported from backend/app/xai/causal.py
export const LEARNER_DAG = {
    nodes: [
        { id: 'sessions_last_7_days', label: 'Sessions / Week', x: 80, y: 180, },
        { id: 'avg_quiz_score', label: 'Quiz Score', x: 300, y: 80, },
        { id: 'streak_days', label: 'Streak Days', x: 80, y: 330, },
        { id: 'knowledge_gap_count', label: 'Knowledge Gaps', x: 520, y: 180, },
        { id: 'topics_mastered', label: 'Topics Mastered', x: 300, y: 280, },
        { id: 'peer_interaction_score', label: 'Peer Interaction', x: 80, y: 480, },
        { id: 'dropout_risk', label: 'Dropout Risk', x: 720, y: 280, isOutcome: true, },
        { id: 'concept_graph_density', label: 'Mastery Level', x: 520, y: 380, },
        { id: 'content_diversity_score', label: 'Content Diversity', x: 80, y: 60, },
        { id: 'study_consistency_score', label: 'Study Consistency', x: 300, y: 180, },
    ],
    edges: [
        { from: 'content_diversity_score', to: 'study_consistency_score', type: 'causal', effect: 0.18, isSignificant: true },
        { from: 'sessions_last_7_days', to: 'avg_quiz_score', type: 'causal', effect: 0.24, isSignificant: true },
        { from: 'sessions_last_7_days', to: 'streak_days', type: 'causal', effect: 0.38, isSignificant: true },
        { from: 'avg_quiz_score', to: 'topics_mastered', type: 'causal', effect: 0.31, isSignificant: true },
        { from: 'study_consistency_score', to: 'topics_mastered', type: 'causal', effect: 0.27, isSignificant: true },
        { from: 'topics_mastered', to: 'knowledge_gap_count', type: 'causal', effect: -0.41, isSignificant: true },
        { from: 'knowledge_gap_count', to: 'dropout_risk', type: 'causal', effect: 0.42, isSignificant: true },
        { from: 'topics_mastered', to: 'concept_graph_density', type: 'causal', effect: 0.55, isSignificant: true },
        { from: 'streak_days', to: 'dropout_risk', type: 'causal', effect: -0.28, isSignificant: true },
        { from: 'peer_interaction_score', to: 'avg_quiz_score', type: 'correlational', effect: 0.15, isSignificant: false },
        { from: 'concept_graph_density', to: 'dropout_risk', type: 'causal', effect: -0.35, isSignificant: true },
        { from: 'sessions_last_7_days', to: 'dropout_risk', type: 'causal', effect: -0.22, isSignificant: true },
    ],
};
/**
 * Get the causal DAG (default learner DAG or custom).
 */
export function getDAG() {
    return LEARNER_DAG;
}
/**
 * Estimate causal effect via the Python DoWhy sidecar.
 */
export async function estimateCausalEffect(treatment, outcome, config) {
    const url = `${config.pythonEngineUrl}/causal/effect`;
    try {
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ treatment, outcome }),
        });
        if (res.ok) {
            const raw = await res.json();
            return {
                treatment: raw.treatment,
                outcome: raw.outcome,
                estimatedEffect: raw.estimated_effect,
                pValue: raw.p_value,
                isSignificant: raw.is_significant,
            };
        }
    }
    catch {
        // Fall back to DAG-encoded effects
    }
    // Fallback: use pre-encoded DAG edge weight
    const edge = LEARNER_DAG.edges.find((e) => e.from === treatment && e.to === outcome);
    return {
        treatment,
        outcome,
        estimatedEffect: edge?.effect ?? 0,
        pValue: edge ? 0.01 : 0.99,
        isSignificant: edge?.isSignificant ?? false,
    };
}
/**
 * Simulate what-if interventions.
 */
export async function whatIf(interventions, config) {
    try {
        const url = `${config.pythonEngineUrl}/causal/whatif`;
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ interventions }),
        });
        if (res.ok) {
            const raw = await res.json();
            return {
                interventions: raw.interventions,
                causalImpacts: raw.causal_impacts,
                totalRiskDelta: raw.total_risk_delta,
            };
        }
    }
    catch {
        // Fallback below
    }
    // Fallback: linear approximation from DAG weights
    const impacts = {};
    let totalDelta = 0;
    for (const [treatment, newVal] of Object.entries(interventions)) {
        const edge = LEARNER_DAG.edges.find((e) => e.from === treatment && e.to === 'dropout_risk');
        if (edge) {
            const delta = newVal * edge.effect * 0.01;
            impacts[treatment] = Math.round(delta * 10000) / 10000;
            totalDelta += delta;
        }
    }
    return {
        interventions,
        causalImpacts: impacts,
        totalRiskDelta: Math.round(totalDelta * 10000) / 10000,
    };
}
export { estimateCausalEffect as effect, whatIf as simulate };
//# sourceMappingURL=index.js.map