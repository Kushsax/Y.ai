"use client";

const HISTORY = Array.from({ length: 10 }, (_, i) => ({
  session: i + 1,
  date: new Date(2026, 3, 2 + i).toLocaleDateString(),
  top3: [
    ["knowledge_gap_count", "sessions_last_7_days", "avg_quiz_score"],
    ["knowledge_gap_count", "avg_quiz_score", "sessions_last_7_days"],
    ["sessions_last_7_days", "knowledge_gap_count", "streak_days"],
    ["knowledge_gap_count", "sessions_last_7_days", "avg_quiz_score"],
    ["avg_quiz_score", "knowledge_gap_count", "quiz_completion_rate"],
    ["sessions_last_7_days", "avg_quiz_score", "knowledge_gap_count"],
    ["knowledge_gap_count", "streak_days", "sessions_last_7_days"],
    ["streak_days", "sessions_last_7_days", "knowledge_gap_count"],
    ["knowledge_gap_count", "sessions_last_7_days", "concepts"],
    ["knowledge_gap_count", "sessions_last_7_days", "avg_quiz_score"],
  ][i],
  consistency: [1.0, 0.67, 0.33, 0.67, 0.33, 0.67, 0.33, 0.33, 0.33, 0.67][i],
  risk: [0.83, 0.79, 0.72, 0.68, 0.71, 0.65, 0.61, 0.55, 0.52, 0.48][i],
}));

const FEATURES_COLORS: Record<string, string> = {
  knowledge_gap_count: "#dc2626",
  sessions_last_7_days: "#2563eb",
  avg_quiz_score: "#7c3aed",
  streak_days: "#0d9488",
  quiz_completion_rate: "#d97706",
  concepts: "#525252",
};

export default function TimelinePage() {
  return (
    <div className="animate-in">
      <h1>Explanation Timeline</h1>
      <p style={{ fontSize: "0.875rem", marginBottom: "24px" }}>Track explanation consistency across sessions — Jaccard similarity of top-3 features</p>

      {/* Risk Trend Chart */}
      <div className="card" style={{ marginBottom: "20px" }}>
        <div className="card-title" style={{ marginBottom: "16px" }}>Risk Score Trend</div>
        <div style={{ display: "flex", alignItems: "end", gap: "4px", height: "120px" }}>
          {HISTORY.map((h) => (
            <div key={h.session} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
              <span style={{ fontSize: "0.6875rem", color: "var(--text-tertiary)" }}>{(h.risk * 100).toFixed(0)}%</span>
              <div style={{
                width: "100%",
                height: `${h.risk * 100}px`,
                background: h.risk > 0.7 ? "var(--risk-high)" : h.risk > 0.4 ? "var(--risk-medium)" : "var(--risk-low)",
                borderRadius: "4px 4px 0 0",
                transition: "height 0.4s ease",
                opacity: 0.8,
              }} />
              <span style={{ fontSize: "0.625rem", color: "var(--text-tertiary)" }}>S{h.session}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Consistency Table */}
      <div className="card">
        <div className="card-title" style={{ marginBottom: "16px" }}>Feature Consistency History</div>
        <div className="table-responsive" style={{ overflowX: "auto", width: "100%" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Session</th>
                <th>Date</th>
              <th>Top 3 Features</th>
              <th>Jaccard Score</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {HISTORY.map((h) => (
              <tr key={h.session}>
                <td style={{ fontWeight: 600 }}>#{h.session}</td>
                <td style={{ color: "var(--text-tertiary)" }}>{h.date}</td>
                <td>
                  <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                    {h.top3.map((feat, i) => (
                      <span key={i} style={{ padding: "2px 8px", borderRadius: "var(--radius-full)", fontSize: "0.75rem", fontWeight: 500, background: `${FEATURES_COLORS[feat] || "#525252"}15`, color: FEATURES_COLORS[feat] || "#525252" }}>
                        {feat.replace(/_/g, " ")}
                      </span>
                    ))}
                  </div>
                </td>
                <td>
                  <span className="text-mono" style={{ fontWeight: 600, color: h.consistency >= 0.6 ? "var(--trust-high)" : h.consistency >= 0.4 ? "var(--trust-medium)" : "var(--trust-low)" }}>
                    {h.consistency.toFixed(2)}
                  </span>
                </td>
                <td>
                  {h.consistency < 0.4 ? (
                    <span className="badge badge-risk-high">⚠ Shifted</span>
                  ) : (
                    <span className="badge badge-risk-low">✓ Stable</span>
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
