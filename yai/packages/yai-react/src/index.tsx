// ─── @yai/react — Reusable XAI Components ─────────────────────
'use client';
import React, { useState, useEffect, useCallback } from 'react';
import type {
  ExplanationResult, TrustScore, CounterfactualResult,
  ActionRecommendation, TimelineEntry, TimelineResult,
  AttentionHead, CausalDAG,
} from '@yai/core';

// ─── SHAP Chart ─────────────────────────────────────────────

interface ShapChartProps {
  shapValues: Record<string, number>;
  maxBars?: number;
  colorPositive?: string;
  colorNegative?: string;
}

export function ShapChart({ shapValues, maxBars = 10, colorPositive = '#d4af37', colorNegative = '#525252' }: ShapChartProps) {
  const sorted = Object.entries(shapValues).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, maxBars);
  const maxAbs = Math.max(...sorted.map(([, v]) => Math.abs(v)), 0.001);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {sorted.map(([feat, val], i) => (
        <div key={feat} style={{
          display: 'grid', gridTemplateColumns: '160px 1fr 70px', alignItems: 'center', gap: '8px',
          animation: `slideIn 0.3s ease-out ${i * 0.05}s both`,
        }}>
          <span style={{ fontSize: '0.8125rem', fontWeight: 600, textTransform: 'capitalize' }}>
            {feat.replace(/_/g, ' ')}
          </span>
          <div style={{ display: 'flex', justifyContent: val > 0 ? 'flex-start' : 'flex-end' }}>
            <div style={{
              height: '20px', borderRadius: '3px', minWidth: '4px',
              width: `${(Math.abs(val) / maxAbs) * 100}%`,
              background: val > 0 ? colorPositive : colorNegative,
              transition: 'width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }} />
          </div>
          <span style={{
            fontFamily: 'monospace', fontSize: '0.875rem', fontWeight: 600, textAlign: 'right',
            color: val > 0 ? colorPositive : colorNegative,
          }}>
            {val > 0 ? '+' : ''}{val.toFixed(3)}
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── Trust Badge ────────────────────────────────────────────

interface TrustBadgeProps {
  trustScore: TrustScore;
  size?: 'sm' | 'md' | 'lg';
  onHover?: () => void;
}

export function TrustBadge({ trustScore, size = 'md', onHover }: TrustBadgeProps) {
  const sizes = { sm: 80, md: 120, lg: 160 };
  const s = sizes[size];
  const colors = { High: '#d4af37', Medium: '#a3a3a3', Low: '#525252' };
  const color = colors[trustScore.label];
  const circumference = 2 * Math.PI * (s / 2 - 8);
  const dashOffset = circumference * (1 - trustScore.score);

  return (
    <div onMouseEnter={onHover} style={{ textAlign: 'center', cursor: 'default' }}>
      <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
        <circle cx={s/2} cy={s/2} r={s/2-8} fill="none" stroke="#1a1a1a" strokeWidth="4" />
        <circle cx={s/2} cy={s/2} r={s/2-8} fill="none" stroke={color} strokeWidth="4"
          strokeDasharray={circumference} strokeDashoffset={dashOffset}
          strokeLinecap="round" transform={`rotate(-90 ${s/2} ${s/2})`}
          style={{ transition: 'stroke-dashoffset 1s ease' }} />
        <text x={s/2} y={s/2-4} textAnchor="middle" fill={color}
          style={{ fontSize: `${s/4}px`, fontWeight: 800 }}>
          {trustScore.score.toFixed(2)}
        </text>
        <text x={s/2} y={s/2+14} textAnchor="middle" fill="#a3a3a3"
          style={{ fontSize: `${s/10}px`, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          {trustScore.label}
        </text>
      </svg>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginTop: '8px' }}>
        {([['Fidelity', trustScore.fidelity], ['Stability', trustScore.stability], ['Complete', trustScore.completeness]] as const).map(([label, val]) => (
          <div key={label} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: val > 0.7 ? '#d4af37' : '#a3a3a3' }}>{val.toFixed(2)}</div>
            <div style={{ fontSize: '0.625rem', color: '#737373', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Prediction Card ────────────────────────────────────────

interface PredictionCardProps {
  value: number;
  label?: string;
  confidence?: number;
  trustScore?: TrustScore;
  modelName?: string;
}

export function PredictionCard({ value, label = 'Risk Score', confidence, trustScore, modelName }: PredictionCardProps) {
  const level = value > 0.7 ? 'high' : value > 0.4 ? 'medium' : 'low';
  const levelColors = { high: '#ffffff', medium: '#d4af37', low: '#a3a3a3' };

  return (
    <div style={{
      background: '#080808', border: '1px solid #262626', padding: '24px',
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      transition: 'border-color 0.3s', position: 'relative', overflow: 'hidden',
    }}>
      <div>
        <div style={{ fontSize: '0.6875rem', color: '#737373', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '8px' }}>
          {label}
        </div>
        <div style={{ fontSize: '3rem', fontWeight: 800, color: levelColors[level], lineHeight: 1, fontFamily: 'Playfair Display, serif' }}>
          {(value * 100).toFixed(0)}%
        </div>
        {modelName && <div style={{ fontSize: '0.75rem', color: '#525252', marginTop: '8px' }}>{modelName}</div>}
        {confidence !== undefined && (
          <div style={{ fontSize: '0.75rem', color: '#a3a3a3', marginTop: '4px' }}>
            Confidence: {(confidence * 100).toFixed(0)}%
          </div>
        )}
      </div>
      {trustScore && <TrustBadge trustScore={trustScore} size="sm" />}
      <span style={{
        position: 'absolute', top: '12px', right: '12px', padding: '2px 8px', borderRadius: '9999px',
        fontSize: '0.75rem', fontWeight: 600, border: `1px solid ${levelColors[level]}`,
        color: level === 'high' ? '#000' : levelColors[level],
        background: level === 'high' ? '#fff' : 'transparent',
      }}>
        {level === 'high' ? 'High Risk' : level === 'medium' ? 'Medium' : 'Low Risk'}
      </span>
    </div>
  );
}

// ─── Counterfactual Panel ───────────────────────────────────

interface CounterfactualPanelProps {
  result: CounterfactualResult;
}

export function CounterfactualPanel({ result }: CounterfactualPanelProps) {
  const [selected, setSelected] = useState(0);
  const cf = result.counterfactuals[selected];
  if (!cf) return <div style={{ color: '#737373' }}>No counterfactuals available</div>;

  return (
    <div>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        {result.counterfactuals.map((_, i) => (
          <button key={i} onClick={() => setSelected(i)} style={{
            padding: '6px 16px', border: `1px solid ${i === selected ? '#d4af37' : '#262626'}`,
            background: i === selected ? '#d4af37' : 'transparent',
            color: i === selected ? '#000' : '#a3a3a3', borderRadius: '9999px',
            fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer',
          }}>
            Option {i + 1}
          </button>
        ))}
      </div>

      <div style={{ fontSize: '0.875rem', color: '#d4af37', marginBottom: '12px' }}>
        New prediction: {(cf.newPrediction * 100).toFixed(1)}% (was {(result.originalPrediction * 100).toFixed(1)}%)
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {cf.humanReadable.map((text, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: '12px', padding: '12px',
            background: '#161616', borderRadius: '8px', border: '1px solid #171717',
          }}>
            <span style={{
              width: '24px', height: '24px', borderRadius: '50%', background: '#fff',
              color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.75rem', fontWeight: 700, flexShrink: 0,
            }}>
              {i + 1}
            </span>
            <span style={{ fontSize: '0.875rem' }}>{text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Recommendation List ────────────────────────────────────

interface RecommendationListProps {
  recommendations: ActionRecommendation[];
  onClickAction?: (rec: ActionRecommendation) => void;
}

export function RecommendationList({ recommendations, onClickAction }: RecommendationListProps) {
  const sourceIcons: Record<string, string> = { shap: '📊', counterfactual: '🔄', causal: '🧬' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {recommendations.map((rec) => (
        <div key={rec.priority} onClick={() => onClickAction?.(rec)} style={{
          display: 'flex', alignItems: 'center', gap: '12px', padding: '14px',
          background: '#161616', borderRadius: '8px', border: '1px solid #171717',
          cursor: onClickAction ? 'pointer' : 'default', transition: 'border-color 0.2s',
        }}>
          <span style={{
            width: '28px', height: '28px', borderRadius: '50%', background: '#d4af37',
            color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.75rem', fontWeight: 700, flexShrink: 0,
          }}>
            {rec.priority}
          </span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{rec.action}</div>
            <div style={{ fontSize: '0.6875rem', color: '#737373', marginTop: '2px' }}>
              {sourceIcons[rec.source]} Source: {rec.source} · Confidence: {(rec.confidence * 100).toFixed(0)}%
            </div>
          </div>
          <span style={{
            padding: '4px 10px', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600,
            border: '1px solid #a3a3a3', color: '#a3a3a3',
          }}>
            {rec.estimatedImpact > 0 ? '-' : '+'}{(Math.abs(rec.estimatedImpact) * 100).toFixed(0)}% risk
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── Timeline Factors ───────────────────────────────────────

interface TimelineFactorsProps {
  timeline: TimelineResult;
}

const FEATURE_COLORS: Record<string, string> = {
  knowledge_gap_count: '#dc2626', sessions_last_7_days: '#2563eb', avg_quiz_score: '#7c3aed',
  streak_days: '#0d9488', quiz_completion_rate: '#d97706', peer_interaction_score: '#059669',
  topics_mastered: '#8b5cf6', concept_graph_density: '#ec4899',
};

export function TimelineFactors({ timeline }: TimelineFactorsProps) {
  return (
    <div>
      <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <span style={{ fontSize: '0.8125rem', color: '#a3a3a3' }}>
          Overall consistency: <strong style={{ color: timeline.overallConsistency > 0.6 ? '#d4af37' : '#a3a3a3' }}>
            {timeline.overallConsistency.toFixed(2)}
          </strong>
        </span>
        {timeline.driftEvents > 0 && (
          <span style={{ padding: '2px 8px', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, background: '#fff', color: '#000' }}>
            ⚠ {timeline.driftEvents} drift event{timeline.driftEvents > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Risk trend mini-chart */}
      <div style={{ display: 'flex', alignItems: 'end', gap: '4px', height: '100px', marginBottom: '20px' }}>
        {timeline.entries.map((e, i) => (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: '0.625rem', color: '#737373' }}>{(e.riskScore * 100).toFixed(0)}%</span>
            <div style={{
              width: '100%', height: `${e.riskScore * 100}px`, borderRadius: '4px 4px 0 0',
              background: e.riskScore > 0.7 ? '#fff' : e.riskScore > 0.4 ? '#d4af37' : '#a3a3a3',
              opacity: 0.8, transition: 'height 0.4s ease',
            }} />
            <span style={{ fontSize: '0.625rem', color: '#737373' }}>S{i + 1}</span>
          </div>
        ))}
      </div>

      {/* Feature table */}
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            {['Session', 'Top 3 Features', 'Jaccard', 'Status'].map((h) => (
              <th key={h} style={{
                textAlign: 'left', padding: '8px', borderBottom: '2px solid #262626',
                fontSize: '0.75rem', fontWeight: 600, color: '#737373', textTransform: 'uppercase',
              }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {timeline.entries.map((e, i) => (
            <tr key={i} style={{ borderBottom: '1px solid #171717' }}>
              <td style={{ padding: '8px', fontWeight: 600, fontSize: '0.875rem' }}>#{i + 1}</td>
              <td style={{ padding: '8px' }}>
                <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                  {e.top3Features.map((f, j) => (
                    <span key={j} style={{
                      padding: '2px 8px', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 500,
                      background: `${FEATURE_COLORS[f] ?? '#525252'}15`, color: FEATURE_COLORS[f] ?? '#525252',
                    }}>
                      {f.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
              </td>
              <td style={{ padding: '8px' }}>
                <span style={{ fontFamily: 'monospace', fontWeight: 600, color: e.consistencyScore >= 0.6 ? '#d4af37' : e.consistencyScore >= 0.4 ? '#a3a3a3' : '#525252' }}>
                  {e.consistencyScore.toFixed(2)}
                </span>
              </td>
              <td style={{ padding: '8px' }}>
                {e.driftFlag ? (
                  <span style={{ padding: '2px 8px', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, background: '#fff', color: '#000' }}>⚠ Shifted</span>
                ) : (
                  <span style={{ padding: '2px 8px', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, border: '1px solid #a3a3a3', color: '#a3a3a3' }}>✓ Stable</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Attention Viewer ───────────────────────────────────────

interface AttentionViewerProps {
  head: AttentionHead;
  inputTokens: string[];
  outputTokens: string[];
  color?: string;
}

export function AttentionViewer({ head, inputTokens, outputTokens, color = '#d4af37' }: AttentionViewerProps) {
  const leftY = (i: number) => 30 + i * 28;
  const rightY = (j: number) => 30 + j * 28;
  const height = Math.max(inputTokens.length, outputTokens.length) * 28 + 40;

  return (
    <svg width="100%" viewBox={`0 0 600 ${height}`} style={{ overflow: 'visible' }}>
      {/* Input tokens (left) */}
      {inputTokens.map((tok, i) => (
        <text key={`in-${i}`} x={120} y={leftY(i) + 4} textAnchor="end" fill="#a3a3a3"
          style={{ fontSize: '11px', fontFamily: 'monospace' }}>
          {tok.replace(/_/g, ' ')}
        </text>
      ))}

      {/* Output tokens (right) */}
      {outputTokens.map((tok, j) => (
        <text key={`out-${j}`} x={480} y={rightY(j) + 4} textAnchor="start" fill="#a3a3a3"
          style={{ fontSize: '11px', fontFamily: 'Inter, sans-serif' }}>
          {tok}
        </text>
      ))}

      {/* Attention lines */}
      {head.weights.map((row, i) =>
        row.map((w, j) => w > 0.03 ? (
          <line key={`${i}-${j}`} x1={130} y1={leftY(i)} x2={470} y2={rightY(j)}
            stroke={color} strokeWidth={w * 5} opacity={Math.min(1, w * 3)}
            style={{ transition: 'opacity 0.3s' }} />
        ) : null)
      )}
    </svg>
  );
}

// ─── Causal Graph ───────────────────────────────────────────

interface CausalGraphProps {
  dag: CausalDAG;
  width?: number;
  height?: number;
}

export function CausalGraph({ dag, width = 850, height = 550 }: CausalGraphProps) {
  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: `${height}px` }}>
      <defs>
        <marker id="yai-arrow-causal" viewBox="0 0 10 6" refX="10" refY="3" markerWidth="10" markerHeight="6" orient="auto">
          <path d="M 0 0 L 10 3 L 0 6 Z" fill="#7c3aed" />
        </marker>
        <marker id="yai-arrow-corr" viewBox="0 0 10 6" refX="10" refY="3" markerWidth="10" markerHeight="6" orient="auto">
          <path d="M 0 0 L 10 3 L 0 6 Z" fill="#d4d4d4" />
        </marker>
      </defs>

      {dag.edges.map((e, i) => {
        const from = dag.nodes.find((n) => n.id === e.from);
        const to = dag.nodes.find((n) => n.id === e.to);
        if (!from || !to) return null;
        const isCausal = e.type === 'causal';
        return (
          <g key={i}>
            <line x1={from.x + 60} y1={from.y + 15} x2={to.x - 5} y2={to.y + 15}
              stroke={isCausal ? '#7c3aed' : '#d4d4d4'} strokeWidth={isCausal ? 2 : 1}
              strokeDasharray={isCausal ? 'none' : '6 4'}
              markerEnd={`url(#yai-arrow-${isCausal ? 'causal' : 'corr'})`} />
            <text x={(from.x + to.x) / 2 + 30} y={(from.y + to.y) / 2 + 5}
              fontSize="10" fill={isCausal ? '#7c3aed' : '#a3a3a3'} fontFamily="monospace">
              {e.effect > 0 ? '+' : ''}{e.effect.toFixed(2)}
            </text>
          </g>
        );
      })}

      {dag.nodes.map((n) => (
        <g key={n.id}>
          <rect x={n.x} y={n.y} width={120} height={30} rx={6}
            fill={n.isOutcome ? '#0a0a0a' : '#fff'} stroke={n.isOutcome ? '#d4af37' : '#d4d4d4'} strokeWidth={1.5} />
          <text x={n.x + 60} y={n.y + 19} textAnchor="middle" fontSize="11"
            fontFamily="Inter, sans-serif" fontWeight={n.isOutcome ? 700 : 500}
            fill={n.isOutcome ? '#d4af37' : '#0a0a0a'}>
            {n.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

// ─── Feedback Widget ────────────────────────────────────────

interface FeedbackWidgetProps {
  explanationId: string;
  onSubmit: (data: { explanationId: string; rating: number; correctionText?: string; actedOnRecommendation: boolean }) => void;
}

export function FeedbackWidget({ explanationId, onSubmit }: FeedbackWidgetProps) {
  const [rating, setRating] = useState(0);
  const [correction, setCorrection] = useState('');
  const [acted, setActed] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    onSubmit({ explanationId, rating, correctionText: correction || undefined, actedOnRecommendation: acted });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div style={{ padding: '16px', background: '#161616', borderRadius: '8px', textAlign: 'center', color: '#d4af37' }}>
        ✓ Thank you for your feedback!
      </div>
    );
  }

  return (
    <div style={{ padding: '16px', background: '#161616', borderRadius: '8px' }}>
      <div style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '12px' }}>Rate this explanation</div>

      <div style={{ display: 'flex', gap: '4px', marginBottom: '12px' }}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button key={star} onClick={() => setRating(star)} style={{
            background: 'transparent', border: 'none', fontSize: '1.5rem', cursor: 'pointer',
            color: star <= rating ? '#d4af37' : '#525252', transition: 'color 0.15s',
          }}>
            ★
          </button>
        ))}
      </div>

      <textarea
        placeholder="Optional: what was incorrect or could improve?"
        value={correction} onChange={(e) => setCorrection(e.target.value)}
        style={{
          width: '100%', padding: '8px', background: '#0a0a0a', border: '1px solid #262626',
          borderRadius: '6px', color: '#fff', fontSize: '0.8125rem', resize: 'vertical',
          minHeight: '60px', fontFamily: 'inherit',
        }}
      />

      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px', fontSize: '0.8125rem', color: '#a3a3a3', cursor: 'pointer' }}>
        <input type="checkbox" checked={acted} onChange={(e) => setActed(e.target.checked)}
          style={{ accentColor: '#d4af37' }} />
        I acted on the recommendation
      </label>

      <button onClick={handleSubmit} disabled={rating === 0} style={{
        marginTop: '12px', padding: '8px 24px', background: rating > 0 ? '#d4af37' : '#262626',
        color: rating > 0 ? '#000' : '#525252', border: 'none', borderRadius: '6px',
        fontWeight: 600, cursor: rating > 0 ? 'pointer' : 'not-allowed', fontSize: '0.8125rem',
      }}>
        Submit Feedback
      </button>
    </div>
  );
}

// ─── useYAI Hook ────────────────────────────────────────────

export function useYAI(apiUrl = 'http://localhost:3100') {
  const [loading, setLoading] = useState(false);

  const api = useCallback(async <T,>(path: string, body?: unknown): Promise<T> => {
    setLoading(true);
    try {
      const res = await fetch(`${apiUrl}${path}`, {
        method: body ? 'POST' : 'GET',
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      return await res.json() as T;
    } finally {
      setLoading(false);
    }
  }, [apiUrl]);

  return { api, loading };
}
