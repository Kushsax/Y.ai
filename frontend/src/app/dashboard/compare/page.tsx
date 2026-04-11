"use client";

const GBT = {
  name: "Gradient Boosted Trees", version: "v1.0",
  risk: 0.83, confidence: 0.79,
  top3: [
    { feature: "knowledge_gap_count", shap: 0.31 },
    { feature: "sessions_last_7_days", shap: -0.28 },
    { feature: "avg_quiz_score", shap: -0.19 },
  ],
};

const LR = {
  name: "Logistic Regression", version: "v1.0",
  risk: 0.76, confidence: 0.72,
  top3: [
    { feature: "sessions_last_7_days", shap: -0.34 },
    { feature: "knowledge_gap_count", shap: 0.27 },
    { feature: "streak_days", shap: -0.21 },
  ],
};

const DIVERGENCES = [
  { feature: "sessions_last_7_days", rankA: 2, rankB: 1, delta: 1 },
  { feature: "knowledge_gap_count", rankA: 1, rankB: 2, delta: 1 },
  { feature: "streak_days", rankA: 4, rankB: 3, delta: 1 },
  { feature: "avg_quiz_score", rankA: 3, rankB: 5, delta: 2 },
];

function ModelCard({ model }: { model: typeof GBT }) {
  return (
    <div className="card">
      <div className="card-header">
        <div>
          <div className="card-title">{model.name}</div>
          <div className="card-subtitle">{model.version}</div>
        </div>
        <span className={`badge badge-risk-${model.risk > 0.7 ? "high" : model.risk > 0.4 ? "medium" : "low"}`}>
          {(model.risk * 100).toFixed(0)}% Risk
        </span>
      </div>

      <div style={{ marginBottom: "16px" }}>
        <div style={{ fontSize: "0.75rem", color: "var(--text-tertiary)", marginBottom: "4px" }}>Confidence</div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{ flex: 1, height: "6px", background: "var(--bg-tertiary)", borderRadius: "3px" }}>
            <div style={{ width: `${model.confidence * 100}%`, height: "100%", background: "var(--text-primary)", borderRadius: "3px" }} />
          </div>
          <span className="text-mono" style={{ fontSize: "0.8125rem" }}>{(model.confidence * 100).toFixed(0)}%</span>
        </div>
      </div>

      <div style={{ fontWeight: 600, fontSize: "0.8125rem", marginBottom: "8px" }}>Top Features</div>
      {model.top3.map((f, i) => (
        <div key={f.feature} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 0", borderBottom: "1px solid var(--border-subtle)" }}>
          <span style={{ width: "20px", height: "20px", borderRadius: "var(--radius-full)", background: "var(--bg-tertiary)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.6875rem", fontWeight: 700 }}>
            {i + 1}
          </span>
          <span style={{ flex: 1, fontSize: "0.8125rem" }}>{f.feature.replace(/_/g, " ")}</span>
          <span className="text-mono" style={{ color: f.shap > 0 ? "var(--shap-positive)" : "var(--shap-negative)", fontWeight: 600 }}>
            {f.shap > 0 ? "+" : ""}{f.shap.toFixed(3)}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function ComparePage() {
  const predDelta = Math.abs(GBT.risk - LR.risk);

  return (
    <div className="animate-in">
      <h1>Model Comparison</h1>
      <p style={{ fontSize: "0.875rem", marginBottom: "24px" }}>Side-by-side comparison of GBT vs Logistic Regression predictions and explanations</p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "20px" }}>
        <ModelCard model={GBT} />
        <ModelCard model={LR} />
      </div>

      {/* Disagreement Panel */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">Disagreement Analysis</div>
          <span className="badge badge-trust" style={{ background: predDelta > 0.1 ? "#fee2e2" : "#dcfce7", color: predDelta > 0.1 ? "#dc2626" : "#15803d" }}>
            {(predDelta * 100).toFixed(1)}% prediction divergence
          </span>
        </div>

        <div className="table-responsive" style={{ overflowX: "auto", width: "100%" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Feature</th>
                <th>GBT Rank</th>
              <th>LR Rank</th>
              <th>Rank Shift</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {DIVERGENCES.map((d) => (
              <tr key={d.feature}>
                <td style={{ fontWeight: 500 }}>{d.feature.replace(/_/g, " ")}</td>
                <td className="text-mono">#{d.rankA}</td>
                <td className="text-mono">#{d.rankB}</td>
                <td className="text-mono" style={{ color: d.delta >= 2 ? "var(--risk-high)" : "var(--text-secondary)" }}>
                  ±{d.delta}
                </td>
                <td>
                  {d.delta >= 2 ? (
                    <span className="badge badge-risk-medium">Divergent</span>
                  ) : (
                    <span className="badge badge-risk-low">Aligned</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}
