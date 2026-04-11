"use client";

const DRIFT_DATA = [
  { feature: "sessions_last_7_days", psi: 0.08, severity: "none", baselineMean: 5.2, currentMean: 4.8 },
  { feature: "avg_quiz_score", psi: 0.12, severity: "info", baselineMean: 67.3, currentMean: 63.1 },
  { feature: "knowledge_gap_count", psi: 0.27, severity: "critical", baselineMean: 14.2, currentMean: 22.8 },
  { feature: "streak_days", psi: 0.15, severity: "warning", baselineMean: 12.1, currentMean: 8.9 },
  { feature: "quiz_completion_rate", psi: 0.06, severity: "none", baselineMean: 0.71, currentMean: 0.68 },
  { feature: "peer_interaction_score", psi: 0.19, severity: "warning", baselineMean: 0.42, currentMean: 0.31 },
  { feature: "concept_graph_density", psi: 0.04, severity: "none", baselineMean: 0.33, currentMean: 0.32 },
  { feature: "video_rewatch_rate", psi: 0.09, severity: "info", baselineMean: 0.35, currentMean: 0.41 },
];

const SHAP_DRIFT = {
  global_consistency: 0.67,
  top3_changed: true,
  baseline_top3: ["knowledge_gap_count", "sessions_last_7_days", "avg_quiz_score"],
  current_top3: ["knowledge_gap_count", "streak_days", "avg_quiz_score"],
};

const ALERTS = [
  { time: "2h ago", type: "critical", message: "knowledge_gap_count PSI exceeded 0.25 — model retraining recommended" },
  { time: "6h ago", type: "warning", message: "streak_days distribution shift detected (PSI: 0.15)" },
  { time: "1d ago", type: "info", message: "peer_interaction_score showing upward drift trend" },
];

export default function DriftPage() {
  const critical = DRIFT_DATA.filter((d) => d.severity === "critical").length;
  const warning = DRIFT_DATA.filter((d) => d.severity === "warning").length;

  return (
    <div className="animate-in">
      <h1>Drift Monitor</h1>
      <p style={{ fontSize: "0.875rem", marginBottom: "24px" }}>Feature & explanation drift detection via PSI (Population Stability Index)</p>

      {/* Alerts */}
      {ALERTS.map((a, i) => (
        <div key={i} style={{
          display: "flex", gap: "12px", alignItems: "start", padding: "12px 16px", marginBottom: "8px",
          background: a.type === "critical" ? "#fef2f2" : a.type === "warning" ? "#fffbeb" : "var(--bg-secondary)",
          borderRadius: "var(--radius-md)", borderLeft: `3px solid ${a.type === "critical" ? "var(--risk-high)" : a.type === "warning" ? "var(--risk-medium)" : "var(--text-tertiary)"}`,
        }}>
          <span style={{ fontSize: "0.875rem" }}>{a.type === "critical" ? "🔴" : a.type === "warning" ? "🟡" : "ℹ️"}</span>
          <div>
            <span style={{ fontSize: "0.8125rem" }}>{a.message}</span>
            <div style={{ fontSize: "0.75rem", color: "var(--text-tertiary)", marginTop: "2px" }}>{a.time}</div>
          </div>
        </div>
      ))}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginTop: "20px" }}>
        {/* Feature Drift PSI Heatmap */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Feature Drift (PSI)</div>
            <div style={{ display: "flex", gap: "8px" }}>
              {critical > 0 && <span className="badge badge-risk-high">{critical} critical</span>}
              {warning > 0 && <span className="badge badge-risk-medium">{warning} warning</span>}
            </div>
          </div>

          {DRIFT_DATA.sort((a, b) => b.psi - a.psi).map((d) => (
            <div key={d.feature} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "8px 0", borderBottom: "1px solid var(--border-subtle)" }}>
              <span style={{ width: "180px", fontSize: "0.8125rem", fontWeight: d.severity === "critical" ? 700 : 400 }}>
                {d.feature.replace(/_/g, " ")}
              </span>
              <div style={{ flex: 1, height: "8px", background: "var(--bg-tertiary)", borderRadius: "4px" }}>
                <div style={{
                  width: `${Math.min(d.psi / 0.3 * 100, 100)}%`, height: "100%",
                  background: d.severity === "critical" ? "var(--risk-high)" : d.severity === "warning" ? "var(--risk-medium)" : d.severity === "info" ? "var(--risk-low)" : "var(--text-muted)",
                  borderRadius: "4px", transition: "width 0.6s ease",
                }} />
              </div>
              <span className="text-mono" style={{ width: "50px", textAlign: "right", fontWeight: 600, color: d.severity === "critical" ? "var(--risk-high)" : d.severity === "warning" ? "var(--risk-medium)" : "var(--text-secondary)" }}>
                {d.psi.toFixed(3)}
              </span>
            </div>
          ))}

          <div style={{ marginTop: "16px", fontSize: "0.75rem", color: "var(--text-tertiary)", display: "flex", gap: "16px" }}>
            <span>◻ &lt;0.10 None</span>
            <span style={{ color: "var(--risk-low)" }}>◼ 0.10–0.20 Info</span>
            <span style={{ color: "var(--risk-medium)" }}>◼ 0.20–0.25 Warning</span>
            <span style={{ color: "var(--risk-high)" }}>◼ &gt;0.25 Critical</span>
          </div>
        </div>

        {/* Explanation Drift */}
        <div className="card">
          <div className="card-title" style={{ marginBottom: "16px" }}>Explanation Drift (SHAP Rank Shift)</div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "24px" }}>
            <div style={{ textAlign: "center", padding: "16px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)" }}>
              <div className="stat-value" style={{ color: SHAP_DRIFT.global_consistency >= 0.7 ? "var(--trust-high)" : "var(--trust-medium)" }}>
                {SHAP_DRIFT.global_consistency.toFixed(2)}
              </div>
              <div className="stat-label">Global Consistency</div>
            </div>
            <div style={{ textAlign: "center", padding: "16px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)" }}>
              <div className="stat-value" style={{ color: SHAP_DRIFT.top3_changed ? "var(--risk-high)" : "var(--risk-low)" }}>
                {SHAP_DRIFT.top3_changed ? "Yes" : "No"}
              </div>
              <div className="stat-label">Top-3 Changed</div>
            </div>
          </div>

          <div style={{ fontWeight: 600, fontSize: "0.8125rem", marginBottom: "8px" }}>Baseline Top-3</div>
          <div style={{ display: "flex", gap: "4px", marginBottom: "16px" }}>
            {SHAP_DRIFT.baseline_top3.map((f, i) => (
              <span key={i} style={{ padding: "4px 10px", background: "var(--bg-tertiary)", borderRadius: "var(--radius-full)", fontSize: "0.75rem" }}>
                {f.replace(/_/g, " ")}
              </span>
            ))}
          </div>

          <div style={{ fontWeight: 600, fontSize: "0.8125rem", marginBottom: "8px" }}>Current Top-3</div>
          <div style={{ display: "flex", gap: "4px" }}>
            {SHAP_DRIFT.current_top3.map((f, i) => {
              const changed = !SHAP_DRIFT.baseline_top3.includes(f);
              return (
                <span key={i} style={{ padding: "4px 10px", background: changed ? "#fee2e2" : "var(--bg-tertiary)", color: changed ? "#dc2626" : "var(--text-primary)", borderRadius: "var(--radius-full)", fontSize: "0.75rem", fontWeight: changed ? 600 : 400 }}>
                  {f.replace(/_/g, " ")} {changed && "⚠"}
                </span>
              );
            })}
          </div>

          <div style={{ marginTop: "24px", padding: "16px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)" }}>
            <div style={{ fontWeight: 600, fontSize: "0.8125rem", marginBottom: "8px" }}>Recommendation</div>
            <p style={{ fontSize: "0.8125rem", lineHeight: 1.6 }}>
              SHAP rank shift detected: <strong>streak_days</strong> has replaced <strong>sessions_last_7_days</strong> as a top-3 feature. Consider retraining with recent data window to stabilize explanations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
