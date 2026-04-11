"use client";
import { useState, useEffect } from "react";
import { yaiApi } from "@/lib/yai-api";
import type { TimelineResult } from "@/lib/yai-api";

const FEATURES_COLORS: Record<string, string> = {
  knowledge_gap_count: "#dc2626", sessions_last_7_days: "#2563eb", avg_quiz_score: "#7c3aed",
  streak_days: "#0d9488", quiz_completion_rate: "#d97706", concepts: "#525252",
  peer_interaction_score: "#059669", topics_mastered: "#8b5cf6", concept_graph_density: "#ec4899",
  help_requests_per_session: "#f97316", content_diversity_score: "#06b6d4",
};

export default function TimelinePage() {
  const [timeline, setTimeline] = useState<TimelineResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    yaiApi.timeline("demo-user")
      .then(setTimeline)
      .catch(() => setTimeline(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="animate-in" style={{ padding: "48px", color: "var(--accent-gold)" }}>Loading timeline from YAI SDK...</div>;
  }

  if (!timeline || timeline.entries.length === 0) {
    return (
      <div className="animate-in">
        <h1>Explanation Timeline</h1>
        <div className="card" style={{ textAlign: "center", padding: "48px", marginTop: "24px" }}>
          <div style={{ fontSize: "2rem", marginBottom: "12px" }}>📈</div>
          <h3>No timeline data yet</h3>
          <p style={{ fontSize: "0.875rem", color: "var(--text-tertiary)", marginTop: "8px" }}>
            Start the YAI API server to generate explanation timeline data.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in">
      <h1>Explanation Timeline</h1>
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
        <p style={{ fontSize: "0.875rem" }}>Track explanation consistency across sessions — Jaccard similarity of top-3 features</p>
        <span style={{ fontSize: "0.6875rem", padding: "4px 10px", background: "rgba(212,175,55,0.15)", color: "var(--accent-gold)", fontWeight: 700 }}>
          YAI SDK LIVE
        </span>
      </div>

      {/* Summary Stats */}
      <div className="card-grid" style={{ marginBottom: "20px" }}>
        {[
          { value: timeline.entries.length.toString(), label: "Sessions Tracked" },
          { value: timeline.overallConsistency.toFixed(2), label: "Overall Consistency", color: timeline.overallConsistency > 0.6 ? "var(--trust-high)" : "var(--trust-medium)" },
          { value: timeline.driftEvents.toString(), label: "Drift Events", color: timeline.driftEvents > 0 ? "var(--risk-high)" : "var(--risk-low)" },
        ].map((s) => (
          <div key={s.label} className="card stat-card">
            <div className="stat-value" style={{ color: s.color || "var(--accent-gold)" }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Risk Trend Chart */}
      <div className="card" style={{ marginBottom: "20px" }}>
        <div className="card-title" style={{ marginBottom: "16px" }}>Risk Score Trend</div>
        <div style={{ display: "flex", alignItems: "end", gap: "4px", height: "120px" }}>
          {timeline.entries.map((h, i) => (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
              <span style={{ fontSize: "0.6875rem", color: "var(--text-tertiary)" }}>{(h.riskScore * 100).toFixed(0)}%</span>
              <div style={{
                width: "100%",
                height: `${h.riskScore * 100}px`,
                background: h.riskScore > 0.7 ? "var(--risk-high)" : h.riskScore > 0.4 ? "var(--risk-medium)" : "var(--risk-low)",
                borderRadius: "4px 4px 0 0", transition: "height 0.4s ease", opacity: 0.8,
              }} />
              <span style={{ fontSize: "0.625rem", color: "var(--text-tertiary)" }}>S{i + 1}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Consistency Table */}
      <div className="card">
        <div className="card-title" style={{ marginBottom: "16px" }}>Feature Consistency History</div>
<<<<<<< HEAD
        <div className="table-responsive" style={{ overflowX: "auto", width: "100%" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Session</th>
                <th>Date</th>
              <th>Top 3 Features</th>
              <th>Jaccard Score</th>
              <th>Status</th>
=======
        <table className="data-table">
          <thead>
            <tr>
              <th>Session</th><th>Top 3 Features</th><th>Jaccard Score</th><th>Status</th>
>>>>>>> 96e0715 (feat: sdk)
            </tr>
          </thead>
          <tbody>
            {timeline.entries.map((h, i) => (
              <tr key={i}>
                <td style={{ fontWeight: 600 }}>#{i + 1}</td>
                <td>
                  <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                    {h.top3Features.map((feat, j) => (
                      <span key={j} style={{
                        padding: "2px 8px", borderRadius: "var(--radius-full)", fontSize: "0.75rem", fontWeight: 500,
                        background: `${FEATURES_COLORS[feat] || "#525252"}15`, color: FEATURES_COLORS[feat] || "#525252"
                      }}>
                        {feat.replace(/_/g, " ")}
                      </span>
                    ))}
                  </div>
                </td>
                <td>
                  <span className="text-mono" style={{
                    fontWeight: 600,
                    color: h.consistencyScore >= 0.6 ? "var(--trust-high)" : h.consistencyScore >= 0.4 ? "var(--trust-medium)" : "var(--trust-low)"
                  }}>
                    {h.consistencyScore.toFixed(2)}
                  </span>
                </td>
                <td>
                  {h.driftFlag ? (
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
