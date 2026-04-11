"use client";
import { useState, useEffect, useMemo } from "react";

interface WhyItem {
  topic: string;
  weight: number;
}

interface SampleVideo {
  title: string;
  channel: string;
  thumbnail: string;
  views: number;
}

interface Recommendation {
  id: string;
  title: string;
  domain: string;
  difficulty: number;
  score: number;
  reason: string;
  why: string[];
  why_items: WhyItem[];
  cf: number;
  consistency: number;
  diversity: number;
  skills: string[];
  n_videos: number;
  n_channels: number;
  sample_videos: SampleVideo[];
  rank: number;
}

interface PipelineData {
  recommendations: Recommendation[];
  pipeline: string;
  generated_at: string;
  n_total_items: number;
  n_educational: number;
  n_topics: number;
  source: string;
}

const DOMAIN_COLORS: Record<string, string> = {
  "Machine": "#7c3aed",
  "Algorithms": "#dc2626",
  "Systems": "#0d9488",
  "Mathematics": "#2563eb",
  "Web": "#d97706",
  "Science": "#525252",
  "General": "#8a8a8a",
  "DevOps": "#16a34a",
};

function getDomainColor(domain: string): string {
  for (const [key, color] of Object.entries(DOMAIN_COLORS)) {
    if (domain.startsWith(key)) return color;
  }
  return "#525252";
}

function DifficultyBar({ value }: { value: number }) {
  const label = value < 0.35 ? "Beginner" : value < 0.6 ? "Intermediate" : value < 0.8 ? "Advanced" : "Expert";
  const color = value < 0.35 ? "var(--risk-low)" : value < 0.6 ? "var(--risk-medium)" : "var(--risk-high)";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      <div style={{ width: "60px", height: "4px", background: "var(--bg-tertiary)", borderRadius: "2px" }}>
        <div style={{ width: `${value * 100}%`, height: "100%", background: color, borderRadius: "2px" }} />
      </div>
      <span style={{ fontSize: "0.6875rem", color, fontWeight: 500 }}>{label}</span>
    </div>
  );
}

export default function RecommendationsPage() {
  const [data, setData] = useState<PipelineData | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/youtube_recommendations.json")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="animate-in" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "400px" }}>
        <div className="loading-pulse" style={{ textAlign: "center" }}>
          <div style={{ fontSize: "2rem", marginBottom: "8px" }}>✦</div>
          <p style={{ color: "var(--text-tertiary)" }}>Loading pipeline results...</p>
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
          <h3>No pipeline data found</h3>
          <p style={{ fontSize: "0.875rem", color: "var(--text-tertiary)", marginTop: "8px", maxWidth: "400px", margin: "8px auto 0" }}>
            Run the ML pipeline first to generate recommendations from your YouTube data:
          </p>
          <div style={{ marginTop: "16px", padding: "12px 16px", background: "var(--bg-tertiary)", borderRadius: "var(--radius-md)", fontFamily: "var(--font-mono)", fontSize: "0.8125rem", display: "inline-block" }}>
            cd ml && python3 pipelines/youtube_pipeline.py
          </div>
        </div>
      </div>
    );
  }

  const recs = data.recommendations;

  return (
    <div className="animate-in">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
        <div>
          <h1>Recommendations</h1>
          <p style={{ fontSize: "0.875rem" }}>
            Personalized from your YouTube learning history via MLOps pipeline
          </p>
        </div>
      </div>

      {/* Pipeline Stats */}
      <div className="card-grid" style={{ marginBottom: "20px" }}>
        {[
          { value: data.n_total_items, label: "Total Items", color: "var(--text-primary)" },
          { value: data.n_educational, label: "Educational", color: "var(--risk-low)" },
          { value: data.n_topics, label: "Topics Found", color: "var(--accent-learner)" },
          { value: data.generated_at?.split("T")[1] || "—", label: "Last Run", color: "var(--text-secondary)" },
        ].map((s) => (
          <div key={s.label} className="card stat-card">
            <div className="stat-value" style={{ color: s.color, fontSize: typeof s.value === "number" ? "2rem" : "1.25rem" }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Pipeline badge */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap" }}>
        <span style={{ fontSize: "0.75rem", padding: "4px 10px", background: "var(--bg-tertiary)", borderRadius: "var(--radius-full)", color: "var(--text-secondary)" }}>
          Pipeline: {data.pipeline}
        </span>
        <span style={{ fontSize: "0.75rem", padding: "4px 10px", background: "var(--bg-tertiary)", borderRadius: "var(--radius-full)", color: "var(--text-secondary)" }}>
          Source: {data.source}
        </span>
      </div>

      {/* Recommendations List */}
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {recs.map((rec, i) => {
          const isExpanded = expandedId === rec.id;
          const domainColor = getDomainColor(rec.domain);

          return (
            <div
              key={rec.id}
              className="card"
              style={{ cursor: "pointer", borderLeft: `3px solid ${domainColor}`, transition: "box-shadow 0.2s ease" }}
              onClick={() => setExpandedId(isExpanded ? null : rec.id)}
            >
              <div style={{ display: "flex", alignItems: "start", gap: "16px" }}>
                {/* Rank */}
                <div style={{ width: "36px", height: "36px", borderRadius: "var(--radius-md)", background: i < 3 ? "var(--text-primary)" : "var(--bg-tertiary)", color: i < 3 ? "#fff" : "var(--text-secondary)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "1rem", flexShrink: 0 }}>
                  {rec.rank}
                </div>

                {/* Content */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <h3 style={{ fontSize: "1rem", fontWeight: 600 }}>{rec.title}</h3>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontSize: "0.75rem", color: "var(--text-tertiary)" }}>{rec.n_videos} videos · {rec.n_channels} channels</span>
                      <span className="text-mono" style={{ fontWeight: 700, fontSize: "0.9375rem" }}>
                        {rec.score.toFixed(3)}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "6px" }}>
                    <span style={{ fontSize: "0.75rem", padding: "2px 8px", background: `${domainColor}15`, color: domainColor, borderRadius: "var(--radius-full)", fontWeight: 500 }}>
                      {rec.domain}
                    </span>
                    <DifficultyBar value={rec.difficulty} />
                    <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                      {rec.skills.slice(0, 4).map((s) => (
                        <span key={s} style={{ fontSize: "0.6875rem", padding: "1px 6px", background: "var(--bg-tertiary)", borderRadius: "var(--radius-full)", color: "var(--text-tertiary)" }}>
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <p style={{ fontSize: "0.8125rem", color: "var(--text-secondary)", marginTop: "8px" }}>
                    {rec.reason}
                  </p>

                  {/* "Because you watched" tags */}
                  {rec.why.length > 0 && (
                    <div style={{ display: "flex", gap: "6px", marginTop: "8px", flexWrap: "wrap", alignItems: "center" }}>
                      <span style={{ fontSize: "0.6875rem", color: "var(--text-tertiary)" }}>Because you watched:</span>
                      {rec.why.map((w, j) => (
                        <span key={j} style={{ fontSize: "0.6875rem", padding: "2px 8px", background: "var(--bg-secondary)", borderRadius: "var(--radius-full)", fontWeight: 500, color: "var(--text-secondary)", maxWidth: "220px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {w}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Expanded: Sample Videos + Score Breakdown */}
                  {isExpanded && (
                    <div style={{ marginTop: "16px", animation: "fadeIn 0.3s ease" }}>
                      {/* Sample Videos */}
                      {rec.sample_videos && rec.sample_videos.length > 0 && (
                        <div style={{ marginBottom: "16px" }}>
                          <div style={{ fontWeight: 600, fontSize: "0.8125rem", marginBottom: "8px" }}>Sample Videos in This Topic</div>
                          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                            {rec.sample_videos.map((v, j) => (
                              <div key={j} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "8px 12px", background: "var(--bg-hover)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)" }}>
                                {v.thumbnail && (
                                  <img src={v.thumbnail} alt="" style={{ width: "80px", height: "45px", objectFit: "cover", borderRadius: "4px" }} />
                                )}
                                <div style={{ flex: 1 }}>
                                  <div style={{ fontSize: "0.8125rem", fontWeight: 500 }}>{v.title}</div>
                                  <div style={{ fontSize: "0.6875rem", color: "var(--text-tertiary)" }}>{v.channel} · {v.views > 0 ? `${(v.views / 1000).toFixed(0)}K views` : ""}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Score Breakdown */}
                      <div style={{ padding: "16px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)" }}>
                        <div style={{ fontWeight: 600, fontSize: "0.8125rem", marginBottom: "12px" }}>Score Breakdown</div>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px" }}>
                          {[
                            { label: "Base Score", value: rec.score, color: "var(--text-primary)" },
                            { label: "Topic Coverage", value: rec.consistency, color: "var(--accent-learner)" },
                            { label: "Channel Diversity", value: rec.diversity, color: "var(--risk-low)" },
                          ].map((s) => (
                            <div key={s.label} style={{ textAlign: "center" }}>
                              <div style={{ fontSize: "1.25rem", fontWeight: 800, color: s.color }}>{s.value.toFixed(3)}</div>
                              <div style={{ fontSize: "0.6875rem", color: "var(--text-tertiary)" }}>{s.label}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Run pipeline CTA */}
      <div style={{ marginTop: "32px", textAlign: "center", padding: "24px", background: "var(--bg-secondary)", borderRadius: "var(--radius-lg)" }}>
        <p style={{ fontSize: "0.8125rem", color: "var(--text-tertiary)" }}>
          Refresh recommendations by running the pipeline:
        </p>
        <div style={{ marginTop: "8px", padding: "8px 16px", background: "var(--bg-card)", border: "1px solid var(--border-default)", borderRadius: "var(--radius-md)", fontFamily: "var(--font-mono)", fontSize: "0.8125rem", display: "inline-block" }}>
          cd ml && python3 pipelines/youtube_pipeline.py
        </div>
      </div>
    </div>
  );
}
