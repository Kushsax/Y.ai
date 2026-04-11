"use client";
import { useState, useEffect } from "react";

interface SignalBreakdown {
  content_similarity: number;
  difficulty_fit: number;
  topic_diversity: number;
  graph_proximity: number;
  novelty: number;
}

interface Recommendation {
  rank: number;
  title: string;
  channel: string;
  topic: number;
  topic_label: string;
  difficulty: number;
  url: string;
  final_score: number;
  signals: SignalBreakdown;
  attribution: SignalBreakdown;
  dominant_signal: string;
  explanation: string;
}

interface Architecture {
  stage_1: string;
  stage_2: string;
  xai_ready: boolean;
  signals: string[];
  weights: SignalBreakdown;
}

interface RecSysData {
  engine: string;
  architecture: Architecture;
  user_interests: string[];
  preferred_difficulty: number;
  n_candidates_retrieved: number;
  n_recommendations: number;
  n_total_videos: number;
  topic_labels: Record<string, string>;
  recommendations: Recommendation[];
}

const SIGNAL_META: Record<string, { label: string; icon: string; color: string; desc: string }> = {
  content_similarity: { label: "Content Match", icon: "🎯", color: "#d4af37", desc: "How well content matches your interests" },
  difficulty_fit: { label: "Difficulty Fit", icon: "📊", color: "#3b82f6", desc: "How appropriate the difficulty level is" },
  topic_diversity: { label: "Topic Diversity", icon: "🌿", color: "#10b981", desc: "Reward for exploring new topic areas" },
  graph_proximity: { label: "Graph Proximity", icon: "🔗", color: "#8b5cf6", desc: "Closeness in the knowledge graph" },
  novelty: { label: "Novelty", icon: "✨", color: "#ec4899", desc: "Penalizes redundant recommendations" },
};

function SignalBar({ signal, value, attribution, weight }: { signal: string; value: number; attribution: number; weight: number }) {
  const meta = SIGNAL_META[signal] || { label: signal, icon: "•", color: "#666", desc: "" };
  const pct = Math.max(0, Math.min(100, value * 100));
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
      <span style={{ fontSize: "0.875rem", width: "20px" }}>{meta.icon}</span>
      <span style={{ width: "120px", fontSize: "0.75rem", fontWeight: 500, color: "var(--text-secondary)" }}>{meta.label}</span>
      <div style={{ flex: 1, height: "16px", background: "var(--bg-tertiary)", overflow: "hidden", position: "relative" }}>
        <div style={{
          width: `${pct}%`, height: "100%",
          background: `linear-gradient(90deg, ${meta.color}, ${meta.color}66)`,
          transition: "width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)"
        }} />
      </div>
      <span style={{ width: "45px", textAlign: "right", fontSize: "0.75rem", fontFamily: "var(--font-mono)", color: meta.color, fontWeight: 700 }}>
        {value.toFixed(3)}
      </span>
      <span style={{ width: "55px", textAlign: "right", fontSize: "0.6875rem", fontFamily: "var(--font-mono)", color: "var(--text-tertiary)" }}>
        ×{weight.toFixed(2)}
      </span>
    </div>
  );
}

function DifficultyBadge({ value }: { value: number }) {
  const label = value < 0.3 ? "Beginner" : value < 0.5 ? "Intermediate" : value < 0.7 ? "Advanced" : "Expert";
  const color = value < 0.3 ? "#10b981" : value < 0.5 ? "#f59e0b" : value < 0.7 ? "#ef4444" : "#8b5cf6";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
      <div style={{ width: "40px", height: "4px", background: "var(--bg-tertiary)", borderRadius: "2px" }}>
        <div style={{ width: `${value * 100}%`, height: "100%", background: color, borderRadius: "2px" }} />
      </div>
      <span style={{ fontSize: "0.6875rem", color, fontWeight: 600 }}>{label}</span>
    </div>
  );
}

export default function RecommendationsPage() {
  const [data, setData] = useState<RecSysData | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedRank, setExpandedRank] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/transformer_recommendations.json")
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then((json) => { setData(json); setLoading(false); })
      .catch((err) => { setError(err.message); setLoading(false); });
  }, []);

  if (loading) {
    return (
      <div className="animate-in" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "400px" }}>
        <div className="loading-pulse" style={{ textAlign: "center" }}>
          <div style={{ fontSize: "2rem", marginBottom: "8px" }}>🧠</div>
          <p style={{ color: "var(--text-tertiary)" }}>Loading transformer recommendations...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="animate-in">
        <h1>Recommendations</h1>
        <div className="card" style={{ textAlign: "center", padding: "48px", marginTop: "24px" }}>
          <div style={{ fontSize: "2rem", marginBottom: "12px" }}>⚠️</div>
          <h3>No recommendations generated yet</h3>
          <p style={{ fontSize: "0.875rem", color: "var(--text-tertiary)", marginTop: "8px" }}>
            Run the transformer recommendation pipeline:
          </p>
          <div style={{ marginTop: "16px", padding: "12px 16px", background: "var(--bg-tertiary)", borderRadius: "var(--radius-md)", fontFamily: "var(--font-mono)", fontSize: "0.8125rem", display: "inline-block" }}>
            python3 app/adaptive_engine/transformer_recsys.py
          </div>
        </div>
      </div>
    );
  }

  const recs = data.recommendations;

  return (
    <div className="animate-in">
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
        <div>
          <h1>Recommendations</h1>
          <p style={{ fontSize: "0.875rem" }}>
            Transformer-powered personalized learning path with xAI-ready attribution
          </p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <span style={{ fontSize: "0.6875rem", padding: "4px 10px", background: "var(--bg-tertiary)", color: "var(--text-secondary)", fontFamily: "var(--font-mono)" }}>
            {data.engine}
          </span>
          {data.architecture.xai_ready && (
            <span style={{ fontSize: "0.6875rem", padding: "4px 10px", background: "rgba(212,175,55,0.15)", color: "var(--accent-gold)", fontWeight: 700 }}>
              xAI READY
            </span>
          )}
        </div>
      </div>

      {/* Stats Row */}
      <div className="card-grid" style={{ marginBottom: "20px" }}>
        {[
          { value: data.n_total_videos.toString(), label: "Video Corpus", color: "var(--text-primary)" },
          { value: data.n_candidates_retrieved.toString(), label: "Candidates Retrieved", color: "var(--accent-gold)" },
          { value: data.n_recommendations.toString(), label: "Final Recommendations", color: "var(--accent-gold)" },
          { value: "5", label: "Scoring Signals", color: "var(--text-secondary)" },
        ].map((s) => (
          <div key={s.label} className="card stat-card">
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Architecture + User Interests */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "20px" }}>
        {/* Architecture Card */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Architecture</div>
              <div className="card-subtitle">Two-stage retrieval + re-ranking pipeline</div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "8px" }}>
            <div style={{ padding: "12px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", borderLeft: "3px solid #3b82f6" }}>
              <div style={{ fontSize: "0.6875rem", letterSpacing: "0.15em", color: "#3b82f6", fontWeight: 700, marginBottom: "4px" }}>STAGE 1 — RETRIEVAL</div>
              <p style={{ fontSize: "0.8125rem", lineHeight: 1.6 }}>{data.architecture.stage_1}</p>
            </div>
            <div style={{ padding: "12px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", borderLeft: "3px solid var(--accent-gold)" }}>
              <div style={{ fontSize: "0.6875rem", letterSpacing: "0.15em", color: "var(--accent-gold)", fontWeight: 700, marginBottom: "4px" }}>STAGE 2 — RE-RANKING</div>
              <p style={{ fontSize: "0.8125rem", lineHeight: 1.6 }}>{data.architecture.stage_2}</p>
            </div>
          </div>
          {/* Signal Weights */}
          <div style={{ marginTop: "16px" }}>
            <div style={{ fontSize: "0.8125rem", fontWeight: 600, marginBottom: "8px" }}>Signal Weight Distribution</div>
            <div style={{ display: "flex", gap: "4px", height: "24px" }}>
              {Object.entries(data.architecture.weights).map(([signal, weight]) => {
                const meta = SIGNAL_META[signal];
                return (
                  <div
                    key={signal}
                    title={`${meta?.label || signal}: ${(weight * 100).toFixed(0)}%`}
                    style={{
                      flex: weight, height: "100%",
                      background: meta?.color || "#666",
                      position: "relative",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "0.5625rem", fontWeight: 700, color: "#fff",
                      letterSpacing: "0.05em",
                      overflow: "hidden"
                    }}
                  >
                    {(weight * 100).toFixed(0)}%
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", gap: "12px", marginTop: "6px", flexWrap: "wrap" }}>
              {Object.entries(SIGNAL_META).map(([key, meta]) => (
                <div key={key} style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <div style={{ width: "8px", height: "8px", background: meta.color, borderRadius: "2px" }} />
                  <span style={{ fontSize: "0.625rem", color: "var(--text-tertiary)" }}>{meta.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* User Interests Card */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">User Interest Profile</div>
              <div className="card-subtitle">Encoded via SentenceTransformer into 384-dim vector</div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "8px" }}>
            {data.user_interests.map((interest, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "center", gap: "10px",
                padding: "10px 14px", background: "var(--bg-hover)",
                border: "1px solid var(--border-subtle)",
                transition: "border-color 0.2s ease"
              }}>
                <span style={{ fontSize: "0.875rem" }}>📌</span>
                <span style={{ fontSize: "0.8125rem", color: "var(--text-secondary)" }}>{interest}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: "16px", padding: "12px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "0.875rem" }}>🎚️</span>
              <span style={{ fontSize: "0.8125rem", color: "var(--text-secondary)" }}>Preferred difficulty:</span>
              <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--accent-gold)" }}>
                {data.preferred_difficulty.toFixed(1)}
              </span>
              <span style={{ fontSize: "0.75rem", color: "var(--text-tertiary)" }}>
                ({data.preferred_difficulty < 0.3 ? "Beginner" : data.preferred_difficulty < 0.5 ? "Intermediate" : "Advanced"})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations List */}
      <div style={{ marginBottom: "8px" }}>
        <h2 style={{ fontSize: "1.25rem" }}>Personalized Learning Path</h2>
        <p style={{ fontSize: "0.8125rem", marginTop: "4px" }}>Click any recommendation to see the full xAI attribution breakdown</p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {recs.map((rec) => {
          const isExpanded = expandedRank === rec.rank;
          const dominantMeta = SIGNAL_META[rec.dominant_signal];

          return (
            <div
              key={rec.rank}
              className="card"
              style={{
                cursor: "pointer",
                borderLeft: `3px solid ${dominantMeta?.color || "var(--accent-gold)"}`,
                transition: "all 0.3s ease"
              }}
              onClick={() => setExpandedRank(isExpanded ? null : rec.rank)}
            >
              <div style={{ display: "flex", alignItems: "start", gap: "14px" }}>
                {/* Rank Badge */}
                <div style={{
                  width: "36px", height: "36px", display: "flex", alignItems: "center", justifyContent: "center",
                  fontWeight: 800, fontSize: "1rem", flexShrink: 0,
                  background: rec.rank <= 3 ? "var(--accent-gold)" : "var(--bg-tertiary)",
                  color: rec.rank <= 3 ? "var(--bg-primary)" : "var(--text-tertiary)",
                  borderRadius: "var(--radius-md)"
                }}>
                  {rec.rank}
                </div>

                {/* Content */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <h3 style={{ fontSize: "0.9375rem", fontWeight: 600, lineHeight: 1.3 }}>{rec.title}</h3>
                    <span className="text-mono" style={{ fontWeight: 800, fontSize: "1rem", color: "var(--accent-gold)", flexShrink: 0, marginLeft: "12px" }}>
                      {rec.final_score.toFixed(4)}
                    </span>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "6px", flexWrap: "wrap" }}>
                    <span style={{ fontSize: "0.6875rem", color: "var(--text-tertiary)" }}>{rec.channel}</span>
                    <span style={{ fontSize: "0.6875rem", padding: "2px 8px", background: `${dominantMeta?.color || "#666"}20`, color: dominantMeta?.color || "#666", fontWeight: 600 }}>
                      {rec.topic_label}
                    </span>
                    <DifficultyBadge value={rec.difficulty} />
                    <span style={{ fontSize: "0.6875rem", padding: "2px 6px", background: "var(--bg-secondary)", color: "var(--text-tertiary)" }}>
                      {dominantMeta?.icon} {dominantMeta?.label}
                    </span>
                  </div>

                  {/* Explanation */}
                  <p style={{ fontSize: "0.8125rem", color: "var(--text-secondary)", marginTop: "8px", lineHeight: 1.6, fontStyle: "italic" }}>
                    &ldquo;{rec.explanation}&rdquo;
                  </p>

                  {/* Expanded: Full Attribution */}
                  {isExpanded && (
                    <div style={{ marginTop: "16px", animation: "fadeIn 0.3s ease" }}>
                      <div style={{ padding: "16px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)" }}>
                        <div style={{ fontWeight: 600, fontSize: "0.8125rem", marginBottom: "12px" }}>
                          xAI Attribution Breakdown
                        </div>
                        {Object.entries(rec.signals).map(([signal, value]) => (
                          <SignalBar
                            key={signal}
                            signal={signal}
                            value={value}
                            attribution={rec.attribution[signal as keyof SignalBreakdown]}
                            weight={SIGNAL_META[signal] ? ({"content_similarity": 0.40, "difficulty_fit": 0.20, "topic_diversity": 0.15, "graph_proximity": 0.15, "novelty": 0.10}[signal] || 0) : 0}
                          />
                        ))}
                        <div style={{ marginTop: "12px", padding: "10px 12px", background: "var(--bg-tertiary)", borderRadius: "var(--radius-md)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <span style={{ fontSize: "0.8125rem", fontWeight: 600 }}>Final Score</span>
                          <span style={{ fontFamily: "var(--font-mono)", fontSize: "1.125rem", fontWeight: 800, color: "var(--accent-gold)" }}>
                            {rec.final_score.toFixed(4)}
                          </span>
                        </div>
                      </div>

                      {/* Counterfactual hint */}
                      <div style={{ marginTop: "10px", padding: "10px 12px", background: "rgba(212,175,55,0.05)", border: "1px solid rgba(212,175,55,0.15)", fontSize: "0.75rem", color: "var(--text-tertiary)" }}>
                        💡 <strong style={{ color: "var(--accent-gold)" }}>xAI Note:</strong> Each signal is independently computed and linearly combined.
                        Changing any signal value directly changes the final score — enabling counterfactual explanations.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
