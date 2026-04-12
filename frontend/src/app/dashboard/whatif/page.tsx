"use client";
import { useState, useEffect } from "react";
import { yaiApi } from "@/lib/yai-api";

const FEATURES = [
  { key: "sessions_last_7_days", label: "Sessions / Week", min: 0, max: 14, step: 1, default: 4 },
  { key: "avg_quiz_score", label: "Avg Quiz Score", min: 0, max: 100, step: 1, default: 68 },
  { key: "streak_days", label: "Streak Days", min: 0, max: 90, step: 1, default: 7 },
  { key: "knowledge_gap_count", label: "Knowledge Gaps", min: 0, max: 80, step: 1, default: 14 },
  { key: "quiz_completion_rate", label: "Quiz Completion", min: 0, max: 1, step: 0.05, default: 0.72 },
  { key: "peer_interaction_score", label: "Peer Interaction", min: 0, max: 1, step: 0.05, default: 0.4 },
  { key: "topics_mastered", label: "Topics Mastered", min: 0, max: 100, step: 1, default: 23 },
  { key: "note_taking_frequency", label: "Note Taking", min: 0, max: 1, step: 0.05, default: 0.6 },
];

function computeRisk(features: Record<string, number>) {
  const logit = (
    -2.5 * (features.sessions_last_7_days / 7)
    - 1.2 * (features.avg_quiz_score / 100)
    + 2.1 * (features.knowledge_gap_count / 80)
    - 1.5 * Math.min(features.streak_days, 30) / 30
    + 1.3 * (1 - features.quiz_completion_rate)
    - 0.8 * features.peer_interaction_score
    + 1.0
  );
  return 1 / (1 + Math.exp(-logit));
}

function clamp(value: number, min = 0, max = 1) {
  return Math.max(min, Math.min(max, value));
}

function computeDerivedMetrics(features: Record<string, number>, risk: number) {
  const masteryProbability = clamp(
    1 - risk * 0.7 + (features.avg_quiz_score / 100) * 0.2
  );

  const engagementForecast = clamp(
    (features.sessions_last_7_days / 14) * 0.45 +
    features.quiz_completion_rate * 0.35 +
    features.note_taking_frequency * 0.2
  );

  const resilienceIndex = clamp(
    (features.streak_days / 90) * 0.4 +
    (1 - features.knowledge_gap_count / 80) * 0.3 +
    features.peer_interaction_score * 0.3
  );

  const interventionPriority = clamp(risk * 0.6 + (1 - masteryProbability) * 0.4);

  return {
    masteryProbability,
    engagementForecast,
    resilienceIndex,
    interventionPriority,
  };
}

export default function WhatIfPage() {
  const original = Object.fromEntries(FEATURES.map((f) => [f.key, f.default]));
  const [modified, setModified] = useState({ ...original });
  const [causalImpacts, setCausalImpacts] = useState<Record<string, number> | null>(null);
  const [causalDelta, setCausalDelta] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const origRisk = computeRisk(original);
  const modRisk = computeRisk(modified);
  const delta = modRisk - origRisk;
  const origDerived = computeDerivedMetrics(original, origRisk);
  const modDerived = computeDerivedMetrics(modified, modRisk);

  const derivedRows = [
    {
      key: "masteryProbability",
      label: "Mastery Probability",
      original: origDerived.masteryProbability,
      modified: modDerived.masteryProbability,
    },
    {
      key: "engagementForecast",
      label: "Engagement Forecast (7d)",
      original: origDerived.engagementForecast,
      modified: modDerived.engagementForecast,
    },
    {
      key: "resilienceIndex",
      label: "Resilience Index",
      original: origDerived.resilienceIndex,
      modified: modDerived.resilienceIndex,
    },
    {
      key: "interventionPriority",
      label: "Intervention Priority",
      original: origDerived.interventionPriority,
      modified: modDerived.interventionPriority,
    },
  ];

  // Call YAI causal what-if when features change
  useEffect(() => {
    const interventions: Record<string, number> = {};
    for (const f of FEATURES) {
      if (modified[f.key] !== original[f.key]) {
        interventions[f.key] = modified[f.key];
      }
    }
    if (Object.keys(interventions).length === 0) {
      setCausalImpacts(null);
      setCausalDelta(null);
      return;
    }

    setLoading(true);
    yaiApi.causal.whatif(interventions)
      .then((res) => {
        setCausalImpacts(res.causalImpacts);
        setCausalDelta(res.totalRiskDelta);
      })
      .catch(() => {
        setCausalImpacts(null);
        setCausalDelta(null);
      })
      .finally(() => setLoading(false));
  }, [modified]);

  return (
    <div className="animate-in">
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
        <div>
          <h1>What-If Sandbox</h1>
          <p style={{ fontSize: "0.875rem" }}>Adjust features and see how the prediction changes — with causal impact analysis</p>
        </div>
        {causalImpacts && (
          <span style={{ fontSize: "0.6875rem", padding: "4px 10px", background: "rgba(212,175,55,0.15)", color: "var(--accent-gold)", fontWeight: 700 }}>
            CAUSAL ENGINE LIVE
          </span>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
        {/* Original */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Original State</div>
            <span className={`badge badge-risk-${origRisk > 0.7 ? "high" : origRisk > 0.4 ? "medium" : "low"}`}>
              {(origRisk * 100).toFixed(0)}% Risk
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "14px" }}>
            {derivedRows.map((row) => (
              <div key={`orig-${row.key}`} style={{ background: "var(--bg-secondary)", padding: "10px", borderRadius: "var(--radius-md)" }}>
                <div style={{ fontSize: "0.6875rem", color: "var(--text-tertiary)", letterSpacing: "0.08em", textTransform: "uppercase" }}>{row.label}</div>
                <div className="text-mono" style={{ fontSize: "1rem", fontWeight: 700, marginTop: "4px" }}>
                  {(row.original * 100).toFixed(1)}%
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {FEATURES.map((f) => (
              <div key={f.key} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <span style={{ width: "140px", fontSize: "0.8125rem", fontWeight: 500 }}>{f.label}</span>
                <div style={{ flex: 1, height: "6px", background: "var(--bg-tertiary)", borderRadius: "3px" }}>
                  <div style={{ width: `${((f.default - f.min) / (f.max - f.min)) * 100}%`, height: "100%", background: "var(--text-primary)", borderRadius: "3px" }} />
                </div>
                <span className="text-mono" style={{ width: "50px", textAlign: "right" }}>
                  {f.max <= 1 ? f.default.toFixed(2) : f.default}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Modified */}
        <div className="card" style={{ borderColor: delta < -0.01 ? "var(--risk-low)" : delta > 0.01 ? "var(--risk-high)" : "var(--border-default)" }}>
          <div className="card-header">
            <div className="card-title">Modified State</div>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <span className={`badge badge-risk-${modRisk > 0.7 ? "high" : modRisk > 0.4 ? "medium" : "low"}`}>
                {(modRisk * 100).toFixed(0)}% Risk
              </span>
              {Math.abs(delta) > 0.01 && (
                <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: delta < 0 ? "var(--risk-low)" : "var(--risk-high)" }}>
                  {delta > 0 ? "+" : ""}{(delta * 100).toFixed(1)}%
                </span>
              )}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "14px" }}>
            {derivedRows.map((row) => {
              const metricDelta = row.modified - row.original;
              return (
                <div key={`mod-${row.key}`} style={{ background: "var(--bg-secondary)", padding: "10px", borderRadius: "var(--radius-md)" }}>
                  <div style={{ fontSize: "0.6875rem", color: "var(--text-tertiary)", letterSpacing: "0.08em", textTransform: "uppercase" }}>{row.label}</div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: "4px" }}>
                    <div className="text-mono" style={{ fontSize: "1rem", fontWeight: 700 }}>
                      {(row.modified * 100).toFixed(1)}%
                    </div>
                    <div className="text-mono" style={{ fontSize: "0.75rem", color: metricDelta >= 0 ? "var(--risk-low)" : "var(--risk-high)" }}>
                      {metricDelta >= 0 ? "+" : ""}
                      {(metricDelta * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {FEATURES.map((f) => {
              const changed = modified[f.key] !== original[f.key];
              return (
                <div key={f.key}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                    <span style={{ fontSize: "0.8125rem", fontWeight: changed ? 600 : 400, color: changed ? "var(--text-primary)" : "var(--text-secondary)" }}>
                      {f.label}
                    </span>
                    <span className="text-mono" style={{ fontWeight: changed ? 600 : 400, color: changed ? "var(--accent-learner)" : "var(--text-tertiary)" }}>
                      {f.max <= 1 ? modified[f.key].toFixed(2) : modified[f.key]}
                    </span>
                  </div>
                  <input
                    type="range" min={f.min} max={f.max} step={f.step}
                    value={modified[f.key]}
                    onChange={(e) => setModified({ ...modified, [f.key]: parseFloat(e.target.value) })}
                    style={{ width: "100%", accentColor: "var(--text-primary)" }}
                  />
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: "16px", textAlign: "center" }}>
            <button className="btn btn-secondary" onClick={() => setModified({ ...original })}>Reset All</button>
          </div>
        </div>
      </div>

      {/* Causal Impact Analysis from YAI SDK */}
      {causalImpacts && Object.keys(causalImpacts).length > 0 && (
        <div className="card" style={{ marginTop: "20px" }}>
          <div className="card-header">
            <div>
              <div className="card-title">Causal Impact Analysis</div>
              <div className="card-subtitle">DoWhy-powered do-calculus — causal (not just correlational) effects on dropout risk</div>
            </div>
            {causalDelta !== null && (
              <span style={{ fontSize: "1.25rem", fontWeight: 800, fontFamily: "var(--font-mono)", color: causalDelta < 0 ? "var(--risk-low)" : "var(--risk-high)" }}>
                {causalDelta > 0 ? "+" : ""}{(causalDelta * 100).toFixed(2)}% risk
              </span>
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "8px" }}>
            {Object.entries(causalImpacts).map(([feature, impact]) => (
              <div key={feature} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px 14px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)" }}>
                <span style={{ flex: 1, fontSize: "0.875rem", fontWeight: 500 }}>{feature.replace(/_/g, " ")}</span>
                <div style={{ width: "200px", height: "8px", background: "var(--bg-tertiary)", borderRadius: "4px", overflow: "hidden" }}>
                  <div style={{
                    width: `${Math.min(100, Math.abs(impact) * 500)}%`, height: "100%",
                    background: impact < 0 ? "var(--risk-low)" : "var(--risk-high)", borderRadius: "4px",
                    marginLeft: impact < 0 ? "auto" : 0,
                  }} />
                </div>
                <span className="text-mono" style={{ width: "80px", textAlign: "right", fontWeight: 600, color: impact < 0 ? "var(--risk-low)" : "var(--risk-high)" }}>
                  {impact > 0 ? "+" : ""}{(impact * 100).toFixed(2)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {loading && (
        <div style={{ textAlign: "center", padding: "12px", color: "var(--text-tertiary)", fontSize: "0.8125rem" }}>
          Computing causal impacts...
        </div>
      )}
    </div>
  );
}
