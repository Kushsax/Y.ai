"use client";
import { useState } from "react";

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

export default function WhatIfPage() {
  const original = Object.fromEntries(FEATURES.map((f) => [f.key, f.default]));
  const [modified, setModified] = useState({ ...original });

  const origRisk = computeRisk(original);
  const modRisk = computeRisk(modified);
  const delta = modRisk - origRisk;

  return (
    <div className="animate-in">
      <h1>What-If Sandbox</h1>
      <p style={{ fontSize: "0.875rem", marginBottom: "24px" }}>Adjust features and see how the prediction changes in real-time</p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
        {/* Original */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Original State</div>
            <span className={`badge badge-risk-${origRisk > 0.7 ? "high" : origRisk > 0.4 ? "medium" : "low"}`}>
              {(origRisk * 100).toFixed(0)}% Risk
            </span>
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
                    type="range"
                    min={f.min}
                    max={f.max}
                    step={f.step}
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
    </div>
  );
}
