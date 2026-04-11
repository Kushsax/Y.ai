// ─── @yai/react — Reusable XAI Components ─────────────────────
'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useCallback } from 'react';
export function ShapChart({ shapValues, maxBars = 10, colorPositive = '#d4af37', colorNegative = '#525252' }) {
    const sorted = Object.entries(shapValues).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, maxBars);
    const maxAbs = Math.max(...sorted.map(([, v]) => Math.abs(v)), 0.001);
    return (_jsx("div", { style: { display: 'flex', flexDirection: 'column', gap: '6px' }, children: sorted.map(([feat, val], i) => (_jsxs("div", { style: {
                display: 'grid', gridTemplateColumns: '160px 1fr 70px', alignItems: 'center', gap: '8px',
                animation: `slideIn 0.3s ease-out ${i * 0.05}s both`,
            }, children: [_jsx("span", { style: { fontSize: '0.8125rem', fontWeight: 600, textTransform: 'capitalize' }, children: feat.replace(/_/g, ' ') }), _jsx("div", { style: { display: 'flex', justifyContent: val > 0 ? 'flex-start' : 'flex-end' }, children: _jsx("div", { style: {
                            height: '20px', borderRadius: '3px', minWidth: '4px',
                            width: `${(Math.abs(val) / maxAbs) * 100}%`,
                            background: val > 0 ? colorPositive : colorNegative,
                            transition: 'width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
                        } }) }), _jsxs("span", { style: {
                        fontFamily: 'monospace', fontSize: '0.875rem', fontWeight: 600, textAlign: 'right',
                        color: val > 0 ? colorPositive : colorNegative,
                    }, children: [val > 0 ? '+' : '', val.toFixed(3)] })] }, feat))) }));
}
export function TrustBadge({ trustScore, size = 'md', onHover }) {
    const sizes = { sm: 80, md: 120, lg: 160 };
    const s = sizes[size];
    const colors = { High: '#d4af37', Medium: '#a3a3a3', Low: '#525252' };
    const color = colors[trustScore.label];
    const circumference = 2 * Math.PI * (s / 2 - 8);
    const dashOffset = circumference * (1 - trustScore.score);
    return (_jsxs("div", { onMouseEnter: onHover, style: { textAlign: 'center', cursor: 'default' }, children: [_jsxs("svg", { width: s, height: s, viewBox: `0 0 ${s} ${s}`, children: [_jsx("circle", { cx: s / 2, cy: s / 2, r: s / 2 - 8, fill: "none", stroke: "#1a1a1a", strokeWidth: "4" }), _jsx("circle", { cx: s / 2, cy: s / 2, r: s / 2 - 8, fill: "none", stroke: color, strokeWidth: "4", strokeDasharray: circumference, strokeDashoffset: dashOffset, strokeLinecap: "round", transform: `rotate(-90 ${s / 2} ${s / 2})`, style: { transition: 'stroke-dashoffset 1s ease' } }), _jsx("text", { x: s / 2, y: s / 2 - 4, textAnchor: "middle", fill: color, style: { fontSize: `${s / 4}px`, fontWeight: 800 }, children: trustScore.score.toFixed(2) }), _jsx("text", { x: s / 2, y: s / 2 + 14, textAnchor: "middle", fill: "#a3a3a3", style: { fontSize: `${s / 10}px`, textTransform: 'uppercase', letterSpacing: '0.1em' }, children: trustScore.label })] }), _jsx("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginTop: '8px' }, children: [['Fidelity', trustScore.fidelity], ['Stability', trustScore.stability], ['Complete', trustScore.completeness]].map(([label, val]) => (_jsxs("div", { style: { textAlign: 'center' }, children: [_jsx("div", { style: { fontSize: '1rem', fontWeight: 700, color: val > 0.7 ? '#d4af37' : '#a3a3a3' }, children: val.toFixed(2) }), _jsx("div", { style: { fontSize: '0.625rem', color: '#737373', textTransform: 'uppercase', letterSpacing: '0.05em' }, children: label })] }, label))) })] }));
}
export function PredictionCard({ value, label = 'Risk Score', confidence, trustScore, modelName }) {
    const level = value > 0.7 ? 'high' : value > 0.4 ? 'medium' : 'low';
    const levelColors = { high: '#ffffff', medium: '#d4af37', low: '#a3a3a3' };
    return (_jsxs("div", { style: {
            background: '#080808', border: '1px solid #262626', padding: '24px',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            transition: 'border-color 0.3s', position: 'relative', overflow: 'hidden',
        }, children: [_jsxs("div", { children: [_jsx("div", { style: { fontSize: '0.6875rem', color: '#737373', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '8px' }, children: label }), _jsxs("div", { style: { fontSize: '3rem', fontWeight: 800, color: levelColors[level], lineHeight: 1, fontFamily: 'Playfair Display, serif' }, children: [(value * 100).toFixed(0), "%"] }), modelName && _jsx("div", { style: { fontSize: '0.75rem', color: '#525252', marginTop: '8px' }, children: modelName }), confidence !== undefined && (_jsxs("div", { style: { fontSize: '0.75rem', color: '#a3a3a3', marginTop: '4px' }, children: ["Confidence: ", (confidence * 100).toFixed(0), "%"] }))] }), trustScore && _jsx(TrustBadge, { trustScore: trustScore, size: "sm" }), _jsx("span", { style: {
                    position: 'absolute', top: '12px', right: '12px', padding: '2px 8px', borderRadius: '9999px',
                    fontSize: '0.75rem', fontWeight: 600, border: `1px solid ${levelColors[level]}`,
                    color: level === 'high' ? '#000' : levelColors[level],
                    background: level === 'high' ? '#fff' : 'transparent',
                }, children: level === 'high' ? 'High Risk' : level === 'medium' ? 'Medium' : 'Low Risk' })] }));
}
export function CounterfactualPanel({ result }) {
    const [selected, setSelected] = useState(0);
    const cf = result.counterfactuals[selected];
    if (!cf)
        return _jsx("div", { style: { color: '#737373' }, children: "No counterfactuals available" });
    return (_jsxs("div", { children: [_jsx("div", { style: { display: 'flex', gap: '8px', marginBottom: '16px' }, children: result.counterfactuals.map((_, i) => (_jsxs("button", { onClick: () => setSelected(i), style: {
                        padding: '6px 16px', border: `1px solid ${i === selected ? '#d4af37' : '#262626'}`,
                        background: i === selected ? '#d4af37' : 'transparent',
                        color: i === selected ? '#000' : '#a3a3a3', borderRadius: '9999px',
                        fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer',
                    }, children: ["Option ", i + 1] }, i))) }), _jsxs("div", { style: { fontSize: '0.875rem', color: '#d4af37', marginBottom: '12px' }, children: ["New prediction: ", (cf.newPrediction * 100).toFixed(1), "% (was ", (result.originalPrediction * 100).toFixed(1), "%)"] }), _jsx("div", { style: { display: 'flex', flexDirection: 'column', gap: '8px' }, children: cf.humanReadable.map((text, i) => (_jsxs("div", { style: {
                        display: 'flex', alignItems: 'center', gap: '12px', padding: '12px',
                        background: '#161616', borderRadius: '8px', border: '1px solid #171717',
                    }, children: [_jsx("span", { style: {
                                width: '24px', height: '24px', borderRadius: '50%', background: '#fff',
                                color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '0.75rem', fontWeight: 700, flexShrink: 0,
                            }, children: i + 1 }), _jsx("span", { style: { fontSize: '0.875rem' }, children: text })] }, i))) })] }));
}
export function RecommendationList({ recommendations, onClickAction }) {
    const sourceIcons = { shap: '📊', counterfactual: '🔄', causal: '🧬' };
    return (_jsx("div", { style: { display: 'flex', flexDirection: 'column', gap: '8px' }, children: recommendations.map((rec) => (_jsxs("div", { onClick: () => onClickAction?.(rec), style: {
                display: 'flex', alignItems: 'center', gap: '12px', padding: '14px',
                background: '#161616', borderRadius: '8px', border: '1px solid #171717',
                cursor: onClickAction ? 'pointer' : 'default', transition: 'border-color 0.2s',
            }, children: [_jsx("span", { style: {
                        width: '28px', height: '28px', borderRadius: '50%', background: '#d4af37',
                        color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.75rem', fontWeight: 700, flexShrink: 0,
                    }, children: rec.priority }), _jsxs("div", { style: { flex: 1 }, children: [_jsx("div", { style: { fontSize: '0.875rem', fontWeight: 500 }, children: rec.action }), _jsxs("div", { style: { fontSize: '0.6875rem', color: '#737373', marginTop: '2px' }, children: [sourceIcons[rec.source], " Source: ", rec.source, " \u00B7 Confidence: ", (rec.confidence * 100).toFixed(0), "%"] })] }), _jsxs("span", { style: {
                        padding: '4px 10px', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600,
                        border: '1px solid #a3a3a3', color: '#a3a3a3',
                    }, children: [rec.estimatedImpact > 0 ? '-' : '+', (Math.abs(rec.estimatedImpact) * 100).toFixed(0), "% risk"] })] }, rec.priority))) }));
}
const FEATURE_COLORS = {
    knowledge_gap_count: '#dc2626', sessions_last_7_days: '#2563eb', avg_quiz_score: '#7c3aed',
    streak_days: '#0d9488', quiz_completion_rate: '#d97706', peer_interaction_score: '#059669',
    topics_mastered: '#8b5cf6', concept_graph_density: '#ec4899',
};
export function TimelineFactors({ timeline }) {
    return (_jsxs("div", { children: [_jsxs("div", { style: { marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '16px' }, children: [_jsxs("span", { style: { fontSize: '0.8125rem', color: '#a3a3a3' }, children: ["Overall consistency: ", _jsx("strong", { style: { color: timeline.overallConsistency > 0.6 ? '#d4af37' : '#a3a3a3' }, children: timeline.overallConsistency.toFixed(2) })] }), timeline.driftEvents > 0 && (_jsxs("span", { style: { padding: '2px 8px', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, background: '#fff', color: '#000' }, children: ["\u26A0 ", timeline.driftEvents, " drift event", timeline.driftEvents > 1 ? 's' : ''] }))] }), _jsx("div", { style: { display: 'flex', alignItems: 'end', gap: '4px', height: '100px', marginBottom: '20px' }, children: timeline.entries.map((e, i) => (_jsxs("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }, children: [_jsxs("span", { style: { fontSize: '0.625rem', color: '#737373' }, children: [(e.riskScore * 100).toFixed(0), "%"] }), _jsx("div", { style: {
                                width: '100%', height: `${e.riskScore * 100}px`, borderRadius: '4px 4px 0 0',
                                background: e.riskScore > 0.7 ? '#fff' : e.riskScore > 0.4 ? '#d4af37' : '#a3a3a3',
                                opacity: 0.8, transition: 'height 0.4s ease',
                            } }), _jsxs("span", { style: { fontSize: '0.625rem', color: '#737373' }, children: ["S", i + 1] })] }, i))) }), _jsxs("table", { style: { width: '100%', borderCollapse: 'collapse' }, children: [_jsx("thead", { children: _jsx("tr", { children: ['Session', 'Top 3 Features', 'Jaccard', 'Status'].map((h) => (_jsx("th", { style: {
                                    textAlign: 'left', padding: '8px', borderBottom: '2px solid #262626',
                                    fontSize: '0.75rem', fontWeight: 600, color: '#737373', textTransform: 'uppercase',
                                }, children: h }, h))) }) }), _jsx("tbody", { children: timeline.entries.map((e, i) => (_jsxs("tr", { style: { borderBottom: '1px solid #171717' }, children: [_jsxs("td", { style: { padding: '8px', fontWeight: 600, fontSize: '0.875rem' }, children: ["#", i + 1] }), _jsx("td", { style: { padding: '8px' }, children: _jsx("div", { style: { display: 'flex', gap: '4px', flexWrap: 'wrap' }, children: e.top3Features.map((f, j) => (_jsx("span", { style: {
                                                padding: '2px 8px', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 500,
                                                background: `${FEATURE_COLORS[f] ?? '#525252'}15`, color: FEATURE_COLORS[f] ?? '#525252',
                                            }, children: f.replace(/_/g, ' ') }, j))) }) }), _jsx("td", { style: { padding: '8px' }, children: _jsx("span", { style: { fontFamily: 'monospace', fontWeight: 600, color: e.consistencyScore >= 0.6 ? '#d4af37' : e.consistencyScore >= 0.4 ? '#a3a3a3' : '#525252' }, children: e.consistencyScore.toFixed(2) }) }), _jsx("td", { style: { padding: '8px' }, children: e.driftFlag ? (_jsx("span", { style: { padding: '2px 8px', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, background: '#fff', color: '#000' }, children: "\u26A0 Shifted" })) : (_jsx("span", { style: { padding: '2px 8px', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, border: '1px solid #a3a3a3', color: '#a3a3a3' }, children: "\u2713 Stable" })) })] }, i))) })] })] }));
}
export function AttentionViewer({ head, inputTokens, outputTokens, color = '#d4af37' }) {
    const leftY = (i) => 30 + i * 28;
    const rightY = (j) => 30 + j * 28;
    const height = Math.max(inputTokens.length, outputTokens.length) * 28 + 40;
    return (_jsxs("svg", { width: "100%", viewBox: `0 0 600 ${height}`, style: { overflow: 'visible' }, children: [inputTokens.map((tok, i) => (_jsx("text", { x: 120, y: leftY(i) + 4, textAnchor: "end", fill: "#a3a3a3", style: { fontSize: '11px', fontFamily: 'monospace' }, children: tok.replace(/_/g, ' ') }, `in-${i}`))), outputTokens.map((tok, j) => (_jsx("text", { x: 480, y: rightY(j) + 4, textAnchor: "start", fill: "#a3a3a3", style: { fontSize: '11px', fontFamily: 'Inter, sans-serif' }, children: tok }, `out-${j}`))), head.weights.map((row, i) => row.map((w, j) => w > 0.03 ? (_jsx("line", { x1: 130, y1: leftY(i), x2: 470, y2: rightY(j), stroke: color, strokeWidth: w * 5, opacity: Math.min(1, w * 3), style: { transition: 'opacity 0.3s' } }, `${i}-${j}`)) : null))] }));
}
export function CausalGraph({ dag, width = 850, height = 550 }) {
    return (_jsxs("svg", { viewBox: `0 0 ${width} ${height}`, style: { width: '100%', height: `${height}px` }, children: [_jsxs("defs", { children: [_jsx("marker", { id: "yai-arrow-causal", viewBox: "0 0 10 6", refX: "10", refY: "3", markerWidth: "10", markerHeight: "6", orient: "auto", children: _jsx("path", { d: "M 0 0 L 10 3 L 0 6 Z", fill: "#7c3aed" }) }), _jsx("marker", { id: "yai-arrow-corr", viewBox: "0 0 10 6", refX: "10", refY: "3", markerWidth: "10", markerHeight: "6", orient: "auto", children: _jsx("path", { d: "M 0 0 L 10 3 L 0 6 Z", fill: "#d4d4d4" }) })] }), dag.edges.map((e, i) => {
                const from = dag.nodes.find((n) => n.id === e.from);
                const to = dag.nodes.find((n) => n.id === e.to);
                if (!from || !to)
                    return null;
                const isCausal = e.type === 'causal';
                return (_jsxs("g", { children: [_jsx("line", { x1: from.x + 60, y1: from.y + 15, x2: to.x - 5, y2: to.y + 15, stroke: isCausal ? '#7c3aed' : '#d4d4d4', strokeWidth: isCausal ? 2 : 1, strokeDasharray: isCausal ? 'none' : '6 4', markerEnd: `url(#yai-arrow-${isCausal ? 'causal' : 'corr'})` }), _jsxs("text", { x: (from.x + to.x) / 2 + 30, y: (from.y + to.y) / 2 + 5, fontSize: "10", fill: isCausal ? '#7c3aed' : '#a3a3a3', fontFamily: "monospace", children: [e.effect > 0 ? '+' : '', e.effect.toFixed(2)] })] }, i));
            }), dag.nodes.map((n) => (_jsxs("g", { children: [_jsx("rect", { x: n.x, y: n.y, width: 120, height: 30, rx: 6, fill: n.isOutcome ? '#0a0a0a' : '#fff', stroke: n.isOutcome ? '#d4af37' : '#d4d4d4', strokeWidth: 1.5 }), _jsx("text", { x: n.x + 60, y: n.y + 19, textAnchor: "middle", fontSize: "11", fontFamily: "Inter, sans-serif", fontWeight: n.isOutcome ? 700 : 500, fill: n.isOutcome ? '#d4af37' : '#0a0a0a', children: n.label })] }, n.id)))] }));
}
export function FeedbackWidget({ explanationId, onSubmit }) {
    const [rating, setRating] = useState(0);
    const [correction, setCorrection] = useState('');
    const [acted, setActed] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const handleSubmit = () => {
        onSubmit({ explanationId, rating, correctionText: correction || undefined, actedOnRecommendation: acted });
        setSubmitted(true);
    };
    if (submitted) {
        return (_jsx("div", { style: { padding: '16px', background: '#161616', borderRadius: '8px', textAlign: 'center', color: '#d4af37' }, children: "\u2713 Thank you for your feedback!" }));
    }
    return (_jsxs("div", { style: { padding: '16px', background: '#161616', borderRadius: '8px' }, children: [_jsx("div", { style: { fontSize: '0.875rem', fontWeight: 600, marginBottom: '12px' }, children: "Rate this explanation" }), _jsx("div", { style: { display: 'flex', gap: '4px', marginBottom: '12px' }, children: [1, 2, 3, 4, 5].map((star) => (_jsx("button", { onClick: () => setRating(star), style: {
                        background: 'transparent', border: 'none', fontSize: '1.5rem', cursor: 'pointer',
                        color: star <= rating ? '#d4af37' : '#525252', transition: 'color 0.15s',
                    }, children: "\u2605" }, star))) }), _jsx("textarea", { placeholder: "Optional: what was incorrect or could improve?", value: correction, onChange: (e) => setCorrection(e.target.value), style: {
                    width: '100%', padding: '8px', background: '#0a0a0a', border: '1px solid #262626',
                    borderRadius: '6px', color: '#fff', fontSize: '0.8125rem', resize: 'vertical',
                    minHeight: '60px', fontFamily: 'inherit',
                } }), _jsxs("label", { style: { display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px', fontSize: '0.8125rem', color: '#a3a3a3', cursor: 'pointer' }, children: [_jsx("input", { type: "checkbox", checked: acted, onChange: (e) => setActed(e.target.checked), style: { accentColor: '#d4af37' } }), "I acted on the recommendation"] }), _jsx("button", { onClick: handleSubmit, disabled: rating === 0, style: {
                    marginTop: '12px', padding: '8px 24px', background: rating > 0 ? '#d4af37' : '#262626',
                    color: rating > 0 ? '#000' : '#525252', border: 'none', borderRadius: '6px',
                    fontWeight: 600, cursor: rating > 0 ? 'pointer' : 'not-allowed', fontSize: '0.8125rem',
                }, children: "Submit Feedback" })] }));
}
// ─── useYAI Hook ────────────────────────────────────────────
export function useYAI(apiUrl = 'http://localhost:3100') {
    const [loading, setLoading] = useState(false);
    const api = useCallback(async (path, body) => {
        setLoading(true);
        try {
            const res = await fetch(`${apiUrl}${path}`, {
                method: body ? 'POST' : 'GET',
                headers: body ? { 'Content-Type': 'application/json' } : undefined,
                body: body ? JSON.stringify(body) : undefined,
            });
            return await res.json();
        }
        finally {
            setLoading(false);
        }
    }, [apiUrl]);
    return { api, loading };
}
//# sourceMappingURL=index.js.map