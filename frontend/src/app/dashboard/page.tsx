"use client";
import { useState, useEffect } from "react";

const DEMO_FEATURES = {
  avg_session_duration_min: 45.2, sessions_last_7_days: 4,
  quiz_completion_rate: 0.72, avg_quiz_score: 68.5,
  streak_days: 7, topics_mastered: 23,
  help_requests_per_session: 2.1, video_rewatch_rate: 0.35,
  note_taking_frequency: 0.6, peer_interaction_score: 0.4,
  concept_graph_density: 0.31, knowledge_gap_count: 14,
  youtube_watch_completion_rate: 0.78, content_diversity_score: 0.55,
};

const SHAP_MOCK: Record<string, number> = {
  knowledge_gap_count: 0.31, sessions_last_7_days: -0.28,
  avg_quiz_score: -0.19, quiz_completion_rate: -0.18,
  streak_days: -0.15, concept_graph_density: -0.14,
  help_requests_per_session: 0.12, peer_interaction_score: -0.09,
  video_rewatch_rate: 0.08, note_taking_frequency: -0.07,
  youtube_watch_completion_rate: -0.06, content_diversity_score: -0.05,
  avg_session_duration_min: -0.04,
};

const CONCEPTS: Record<string, number> = {
  "Study Consistency": -0.43, "Knowledge Gaps": 0.38,
  "Knowledge Depth": -0.22, "Learning Engagement": -0.11, "Social Learning": 0.09,
};

function RiskBadge({ risk }: { risk: number }) {
  const level = risk > 0.7 ? "high" : risk > 0.4 ? "medium" : "low";
  const labels = { high: "High Risk", medium: "Medium", low: "Low Risk" };
  return <span className={`badge badge-risk-${level}`}>{labels[level]}</span>;
}

function SHAPBar({ feature, value, maxAbs }: { feature: string; value: number; maxAbs: number }) {
  const width = Math.abs(value) / maxAbs * 100;
  const isPositive = value > 0;
  return (
    <div className="shap-bar-row animate-slide" style={{ animationDelay: `${Math.random() * 0.3}s` }}>
      <span className="text-feature-name">{feature.replace(/_/g, " ")}</span>
      <div style={{ display: "flex", justifyContent: isPositive ? "flex-start" : "flex-end" }}>
        <div className={`shap-bar ${isPositive ? "positive" : "negative"}`} style={{ width: `${width}%`, minWidth: "4px" }} />
      </div>
      <span className="text-mono" style={{ color: isPositive ? "var(--shap-positive)" : "var(--shap-negative)", fontWeight: 600 }}>
        {value > 0 ? "+" : ""}{value.toFixed(3)}
      </span>
    </div>
  );
}

export default function DashboardPage() {
  const [audience, setAudience] = useState<"learner" | "instructor">("learner");
  const risk = 0.83;
  const sorted = Object.entries(SHAP_MOCK).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  const maxAbs = Math.max(...Object.values(SHAP_MOCK).map(Math.abs));

  const narration = audience === "learner"
    ? "Your learning journey shows some areas for growth 💪 The biggest factor is your knowledge gaps — closing even a few would make a meaningful difference. Your study sessions this week have been lower than usual, but your quiz scores show real potential!"
    : `Model: gbt_v1.0 | Confidence: 66% | Stability: 0.82\nDominant concept: Study Consistency (SHAP: -0.43)\nTop features: knowledge_gap_count (+0.310), sessions_last_7_days (-0.280), avg_quiz_score (-0.190)\nTrust Score: 0.78 (High)`;

  return (
    <div className="animate-in">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
        <div>
          <h1>Dashboard</h1>
          <p style={{ fontSize: "0.875rem" }}>Learner prediction with explainable AI insights</p>
        </div>
        <div className="audience-toggle">
          <button className={audience === "learner" ? "active" : ""} onClick={() => setAudience("learner")}>👤 Learner</button>
          <button className={audience === "instructor" ? "active" : ""} onClick={() => setAudience("instructor")}>🎓 Instructor</button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="card-grid" style={{ marginBottom: "20px" }}>
        {[
          { value: `${(risk * 100).toFixed(0)}%`, label: "Dropout Risk", color: "var(--risk-high)" },
          { value: "0.78", label: "Trust Score", color: "var(--trust-high)" },
          { value: "0.82", label: "Stability", color: "var(--text-primary)" },
          { value: "23", label: "Topics Mastered", color: "var(--accent-learner)" },
        ].map((s) => (
          <div key={s.label} className="card stat-card">
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
        {/* XAI Card */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Prediction & Explanation</div>
              <div className="card-subtitle">Feature-level SHAP analysis</div>
            </div>
            <RiskBadge risk={risk} />
          </div>

          {/* Narration */}
          <div style={{ background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", padding: "16px", marginBottom: "20px", borderLeft: `3px solid ${audience === "learner" ? "var(--accent-learner)" : "var(--accent-instructor)"}` }}>
            <p style={{ fontSize: "0.875rem", lineHeight: 1.7, whiteSpace: "pre-line", color: "var(--text-secondary)" }}>{narration}</p>
          </div>

          {/* SHAP Waterfall */}
          <div className="shap-bar-container">
            {sorted.slice(0, 8).map(([feat, val]) => (
              <SHAPBar key={feat} feature={feat} value={val} maxAbs={maxAbs} />
            ))}
          </div>
        </div>

        {/* Concept Level */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Concept-Level Explanation</div>
              <div className="card-subtitle">Aggregated feature → concept mapping</div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {Object.entries(CONCEPTS).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).map(([concept, score]) => (
              <div key={concept} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <span style={{ width: "160px", fontWeight: 600, fontSize: "0.875rem" }}>{concept}</span>
                <div style={{ flex: 1, height: "8px", background: "var(--bg-tertiary)", borderRadius: "4px", overflow: "hidden" }}>
                  <div style={{
                    width: `${Math.abs(score) * 100}%`,
                    height: "100%",
                    background: score > 0 ? "var(--shap-positive)" : "var(--shap-negative)",
                    borderRadius: "4px",
                    transition: "width 0.6s ease",
                  }} />
                </div>
                <span className="text-mono" style={{ width: "60px", textAlign: "right", color: score > 0 ? "var(--shap-positive)" : "var(--shap-negative)" }}>
                  {score > 0 ? "+" : ""}{score.toFixed(3)}
                </span>
              </div>
            ))}
          </div>

          {/* Trust Score */}
          <div style={{ marginTop: "32px", padding: "20px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)" }}>
            <div style={{ fontWeight: 600, fontSize: "0.875rem", marginBottom: "12px" }}>Trust Score Breakdown</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
              {[
                { label: "Fidelity", value: 0.91 },
                { label: "Stability", value: 0.82 },
                { label: "Completeness", value: 0.76 },
              ].map((t) => (
                <div key={t.label} style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "1.5rem", fontWeight: 800, color: t.value > 0.7 ? "var(--trust-high)" : "var(--trust-medium)" }}>{t.value.toFixed(2)}</div>
                  <div style={{ fontSize: "0.6875rem", color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{t.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Counterfactual Cards */}
          <div style={{ marginTop: "24px" }}>
            <div style={{ fontWeight: 600, fontSize: "0.875rem", marginBottom: "12px" }}>Counterfactual Actions</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {[
                { action: "Increase sessions to 6/week", impact: "−12% risk", priority: 1 },
                { action: "Close 5 knowledge gaps", impact: "−8% risk", priority: 2 },
                { action: "Improve quiz score to 75+", impact: "−6% risk", priority: 3 },
              ].map((cf) => (
                <div key={cf.priority} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px", background: "var(--bg-hover)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)" }}>
                  <span style={{ width: "24px", height: "24px", borderRadius: "var(--radius-full)", background: "var(--text-primary)", color: "var(--text-inverse)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem", fontWeight: 700 }}>
                    {cf.priority}
                  </span>
                  <span style={{ flex: 1, fontSize: "0.875rem" }}>{cf.action}</span>
                  <span className="badge badge-risk-low">{cf.impact}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
