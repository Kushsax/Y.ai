"use client";
import { useState, useEffect } from "react";

interface EngineModule {
  name: string;
  nodes?: number;
  edges?: number;
  topics?: number;
  dimensions?: number;
  walks?: number;
  videos_scored?: number;
  mean?: number;
  std?: number;
  users?: number;
  interactions?: number;
  best_auc?: number;
  decay_alpha?: number;
  zpd_range?: string;
}

interface VideoItem {
  title: string;
  topic: number;
  difficulty: number;
  channel: string;
}

interface AdaptiveData {
  engine: string;
  modules: EngineModule[];
  difficulty_distribution: { easy: number; medium: number; hard: number; expert: number };
  sample_recommendations: VideoItem[];
  top_difficult: VideoItem[];
}

const MODULE_COLORS: Record<string, string> = {
  "Knowledge Graph": "#8b5cf6",
  "Node2Vec Embeddings": "#3b82f6",
  "Difficulty Estimation": "#f59e0b",
  "Mastery GRU": "#ec4899",
  "Mastery Propagation": "#10b981",
  "ZPD Recommender": "#d4af37"
};

function DiffBar({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  const pct = (count / total) * 100;
  return (
    <div className="diff-bar-row" style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
      <span className="diff-bar-label" style={{ fontSize: "0.8125rem", fontWeight: 600, color }}>{label}</span>
      <div className="diff-bar-track-wrapper" style={{ flex: 1, display: "flex", alignItems: "center", gap: "12px" }}>
        <div style={{ flex: 1, height: "20px", background: "var(--bg-tertiary)", overflow: "hidden" }}>
          <div style={{
            width: `${pct}%`, height: "100%",
            background: `linear-gradient(90deg, ${color}, ${color}66)`,
            transition: "width 1s cubic-bezier(0.34, 1.56, 0.64, 1)"
          }} />
        </div>
        <span style={{ width: "40px", textAlign: "right", fontSize: "0.875rem", fontFamily: "var(--font-mono)", fontWeight: 700, color }}>{count}</span>
      </div>
    </div>
  );
}

export default function AdaptiveEnginePage() {
  const [data, setData] = useState<AdaptiveData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"easy" | "hard">("easy");

  useEffect(() => {
    fetch("/adaptive_engine_data.json")
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then((json) => { setData(json); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="animate-in" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "400px" }}>
        <div className="loading-pulse" style={{ textAlign: "center" }}>
          <div style={{ fontSize: "2rem", marginBottom: "8px" }}>🔮</div>
          <p style={{ color: "var(--text-tertiary)" }}>Loading adaptive engine...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="animate-in">
        <h1>Adaptive Engine</h1>
        <div className="card" style={{ textAlign: "center", padding: "48px", marginTop: "24px" }}>
          <h3>No engine data found</h3>
          <p style={{ marginTop: "8px" }}>Run the adaptive pipeline first.</p>
        </div>
      </div>
    );
  }

  const dist = data.difficulty_distribution;
  const total = dist.easy + dist.medium + dist.hard + dist.expert;
  const videoList = tab === "easy" ? data.sample_recommendations : data.top_difficult;

  return (
    <div className="animate-in">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", marginBottom: "24px" }}>
        <div style={{ flex: "1 1 min-content" }}>
          <h1>Adaptive Engine</h1>
          <p style={{ fontSize: "0.875rem", wordBreak: "break-word" }}>Knowledge graph → difficulty → mastery → recommendations pipeline</p>
        </div>
        <span style={{ fontSize: "0.75rem", padding: "4px 10px", background: "var(--bg-tertiary)", borderRadius: "var(--radius-full)", color: "var(--text-secondary)", flexShrink: 0, marginTop: "6px" }}>
          6 Modules · End-to-End
        </span>
      </div>

      {/* Pipeline Modules Grid */}
      <div className="responsive-three-col" style={{ marginBottom: "20px" }}>
        {data.modules.map((mod) => {
          const color = MODULE_COLORS[mod.name] || "var(--text-secondary)";

          // Build metric display
          const stats: { label: string; value: string }[] = [];
          if (mod.nodes) stats.push({ label: "Nodes", value: mod.nodes.toLocaleString() });
          if (mod.edges) stats.push({ label: "Edges", value: mod.edges.toLocaleString() });
          if (mod.topics) stats.push({ label: "Topics", value: mod.topics.toString() });
          if (mod.dimensions) stats.push({ label: "Dims", value: mod.dimensions.toString() });
          if (mod.walks) stats.push({ label: "Walks", value: mod.walks.toLocaleString() });
          if (mod.videos_scored) stats.push({ label: "Videos", value: mod.videos_scored.toString() });
          if (mod.mean !== undefined) stats.push({ label: "Mean", value: mod.mean.toFixed(3) });
          if (mod.users) stats.push({ label: "Users", value: mod.users.toString() });
          if (mod.best_auc) stats.push({ label: "AUC", value: mod.best_auc.toFixed(4) });
          if (mod.decay_alpha) stats.push({ label: "α", value: mod.decay_alpha.toString() });
          if (mod.zpd_range) stats.push({ label: "ZPD", value: mod.zpd_range });

          return (
            <div key={mod.name} className="card" style={{ borderTop: `2px solid ${color}`, padding: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
                <span style={{ fontSize: "0.8125rem", fontWeight: 700, letterSpacing: "0.05em" }}>{mod.name}</span>
              </div>
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                {stats.map((s) => (
                  <div key={s.label} style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "1.125rem", fontWeight: 800, color, fontFamily: "var(--font-serif)" }}>{s.value}</div>
                    <div style={{ fontSize: "0.5625rem", letterSpacing: "0.15em", color: "var(--text-tertiary)", textTransform: "uppercase" }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="responsive-two-col">
        {/* Difficulty Distribution */}
        <div className="card">
          <div className="card-header" style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            <div>
              <div className="card-title">Difficulty Distribution</div>
              <div className="card-subtitle" style={{ whiteSpace: "normal", wordBreak: "break-word", lineHeight: "1.4", marginTop: "4px" }}>{total} videos scored via semantic + structural analysis</div>
            </div>
          </div>
          <div style={{ marginTop: "12px" }}>
            <DiffBar label="Easy" count={dist.easy} total={total} color="#10b981" />
            <DiffBar label="Medium" count={dist.medium} total={total} color="#f59e0b" />
            <DiffBar label="Hard" count={dist.hard} total={total} color="#ef4444" />
            <DiffBar label="Expert" count={dist.expert} total={total} color="#8b5cf6" />
          </div>

          {/* Pipeline Flow */}
          <div style={{ marginTop: "24px", padding: "16px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)" }}>
            <div style={{ fontSize: "0.8125rem", fontWeight: 600, marginBottom: "12px" }}>Pipeline Flow</div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap", rowGap: "10px" }}>
              {["BERTopic Clusters", "→", "NetworkX Graph", "→", "Node2Vec", "→", "Difficulty Scores", "→", "GRU Mastery", "→", "Propagation", "→", "ZPD Recs"].map((step, i) => (
                step === "→" ? (
                  <span key={i} style={{ color: "var(--accent-gold)", fontSize: "0.75rem" }}>→</span>
                ) : (
                  <span key={i} style={{
                    fontSize: "0.6875rem", padding: "3px 8px",
                    background: "var(--bg-tertiary)",
                    color: "var(--text-secondary)",
                    fontFamily: "var(--font-mono)"
                  }}>{step}</span>
                )
              ))}
            </div>
          </div>
        </div>

        {/* Video Recommendations */}
        <div className="card">
          <div className="card-header" style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "flex-start" }}>
            <div>
              <div className="card-title">Content by Difficulty</div>
              <div className="card-subtitle" style={{ whiteSpace: "normal", wordBreak: "break-word", lineHeight: "1.4", marginTop: "4px" }}>Scored via semantic complexity + graph structure</div>
            </div>
            <div className="audience-toggle" style={{ flexShrink: 0, marginTop: "2px" }}>
              <button className={tab === "easy" ? "active" : ""} onClick={() => setTab("easy")}>Easiest</button>
              <button className={tab === "hard" ? "active" : ""} onClick={() => setTab("hard")}>Hardest</button>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "8px" }}>
            {videoList.map((v, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "center", gap: "12px", flexWrap: "nowrap",
                padding: "10px 12px", background: "var(--bg-hover)",
                border: "1px solid var(--border-subtle)",
                transition: "border-color 0.2s ease"
              }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--accent-gold)")}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border-subtle)")}
              >
                <div style={{
                  width: "28px", height: "28px", display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "0.75rem", fontWeight: 800, borderRadius: "var(--radius-md)",
                  background: i < 3 ? "var(--accent-gold)" : "var(--bg-tertiary)",
                  color: i < 3 ? "var(--bg-primary)" : "var(--text-tertiary)",
                  flexShrink: 0
                }}>
                  {i + 1}
                </div>
                <div style={{ flex: 1, minWidth: 0, paddingRight: "8px" }}>
                  <div style={{ fontSize: "0.8125rem", fontWeight: 500, wordBreak: "break-word", lineHeight: "1.4" }}>
                    {v.title}
                  </div>
                  <div style={{ fontSize: "0.6875rem", color: "var(--text-tertiary)", marginTop: "4px", wordBreak: "break-word", lineHeight: "1.3" }}>
                    Topic {v.topic} · {v.channel}
                  </div>
                </div>
                <div style={{
                  display: "flex", alignItems: "center", gap: "6px", flexShrink: 0
                }}>
                  <div style={{ width: "40px", height: "4px", background: "var(--bg-tertiary)", borderRadius: "2px" }}>
                    <div style={{
                      width: `${v.difficulty * 100}%`, height: "100%", borderRadius: "2px",
                      background: v.difficulty < 0.3 ? "#10b981" : v.difficulty < 0.6 ? "#f59e0b" : "#ef4444"
                    }} />
                  </div>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-secondary)" }}>
                    {v.difficulty.toFixed(3)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
