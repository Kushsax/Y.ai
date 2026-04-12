"use client";
import { useState, useEffect } from "react";
import { yaiApi } from "@/lib/yai-api";
import { InstructorDashboard } from "@/components/InstructorDashboard";
import type { ExplanationResult, PredictionResult, ActionRecommendation, CounterfactualResult } from "@/lib/yai-api";

interface LocalMetrics {
  features: Record<string, number>;
  risk_score: number;
  trust_score: number;
  stability_score: number;
  shap_values: Record<string, number>;
  dominant_concept: string;
  concepts: Record<string, number>;
}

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
      <span className="text-feature-name shap-label">{feature.replace(/_/g, " ")}</span>
      <div style={{ flex: 1, display: "flex", justifyContent: isPositive ? "flex-start" : "flex-end", minWidth: "120px" }}>
        <div className={`shap-bar ${isPositive ? "positive" : "negative"}`} style={{ width: `${width}%`, minWidth: "4px" }} />
      </div>
      <span className="text-mono" style={{ color: isPositive ? "var(--shap-positive)" : "var(--shap-negative)", fontWeight: 600, width: "50px", textAlign: "right" }}>
        {value > 0 ? "+" : ""}{value.toFixed(3)}
      </span>
    </div>
  );
}

export default function DashboardPage() {
  const [audience, setAudience] = useState<"learner" | "instructor">("learner");
  const [metrics, setMetrics] = useState<LocalMetrics | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [yaiData, setYaiData] = useState<{ prediction: PredictionResult; explanation: ExplanationResult } | null>(null);
  const [recommendations, setRecommendations] = useState<ActionRecommendation[]>([]);
  const [counterfactuals, setCFs] = useState<CounterfactualResult | null>(null);
  const [yaiError, setYaiError] = useState(false);

  useEffect(() => {
    const role = localStorage.getItem("y_ai_role");
    if (role === "instructor") {
      setAudience("instructor");
    }
  }, []);

  // Load local metrics (existing pipeline)
  useEffect(() => {
    const checkPipelineStatus = async () => {
      try {
        const res = await fetch("http://localhost:5005/auth/pipeline-status");
        if (!res.ok) throw new Error("Status API fail");
        const data = await res.json();
        if (data.status === "running") {
          setIsAnalyzing(true);
          setTimeout(checkPipelineStatus, 2000);
        } else {
          setIsAnalyzing(false);
          fetch("/dashboard_metrics.json")
            .then(res => res.json())
            .then(data => setMetrics(data))
            .catch(err => console.error("Failed to fetch dashboard metrics", err));
        }
      } catch {
        fetch("/dashboard_metrics.json")
          .then(res => res.json())
          .then(data => setMetrics(data))
          .catch(err => console.error("Failed to fetch dashboard metrics", err));
      }
    };
    checkPipelineStatus();
  }, []);

  // Load YAI SDK data
  useEffect(() => {
    Promise.all([
      yaiApi.predict().catch(() => null),
      yaiApi.recommend().catch(() => null),
      yaiApi.counterfactual().catch(() => null),
    ]).then(([pred, recs, cfs]) => {
      if (pred) setYaiData(pred);
      if (recs) setRecommendations(recs.recommendations);
      if (cfs) setCFs(cfs);
    }).catch(() => setYaiError(true));
  }, []);

  if (audience === "instructor") {
    return <InstructorDashboard />;
  }

  if (isAnalyzing) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "50vh", color: "var(--accent-gold)" }}>
        <div style={{ fontFamily: "var(--font-serif)", fontSize: "2rem", marginBottom: "16px" }}>Analyzing Pipeline...</div>
        <div style={{ fontFamily: "var(--font-sans)", letterSpacing: "0.15em", fontSize: "0.875rem", opacity: 0.7 }}>
          Extracting Knowledge Graph & SHAP Dynamics
        </div>
      </div>
    );
  }

  if (!metrics) {
    return <div style={{ padding: "48px", color: "var(--accent-gold)" }}>Loading intelligence...</div>;
  }

  const { risk_score, trust_score, stability_score, shap_values, concepts, dominant_concept, features } = metrics;

  // Prefer YAI SDK data when available
  const effectiveShap = yaiData?.explanation?.shapValues ?? shap_values;
  const effectiveRisk = yaiData?.prediction?.value ?? risk_score;
  const effectiveTrust = yaiData?.explanation?.trustScore;

  const sorted = Object.entries(effectiveShap).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  const maxAbs = Math.max(...Object.values(effectiveShap).map(Math.abs));

  const narration = `Your learning profile shows a highly diversified interest. However, your ${dominant_concept.toLowerCase()} might be causing friction. Exploring more structured content could help close gaps.`;

  return (
    <div className="animate-in">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
        <div>
          <h1>Student Dashboard</h1>
          <p style={{ fontSize: "0.875rem" }}>Learner prediction with explainable AI insights {yaiData && <span style={{ color: "var(--accent-gold)", fontSize: "0.6875rem", marginLeft: "8px" }}>● YAI SDK LIVE</span>}</p>
        </div>
      </div>

      <div className="card-grid" style={{ marginBottom: "20px" }}>
        {[
          { value: (effectiveTrust?.score ?? trust_score).toFixed(2), label: "Trust Score", color: "var(--trust-high)" },
          { value: (effectiveTrust?.stability ?? stability_score).toFixed(2), label: "Stability", color: "var(--text-primary)" },
          { value: features.topics_mastered?.toString() || "0", label: "Topics Mastered", color: "var(--accent-learner)" },
        ].map((s) => (
          <div key={s.label} className="card stat-card">
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="responsive-two-col">
            {/* Left Column (Top 3 Videos Watched) */}
            <div className="card" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div className="card-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div className="card-title">Top 3 Videos Watched</div>
                  <div className="card-subtitle">Based on engagement</div>
                </div>
                <button className="badge" style={{ padding: "6px 16px", fontSize: "0.8125rem", background: "var(--accent-gold)", border: "1px solid var(--accent-gold)", color: "#000", cursor: "pointer", boxShadow: "0 2px 4px rgba(0,0,0,0.2)", boxSizing: "border-box" }}>
                  Why?
                </button>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {[
                  {
                    id: 1,
                    title: "Introduction to Thermodynamics",
                    desc: "A comprehensive overview of heat, work, and temperature.",
                    thumb: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80",
                    watchTime: "2h 15m",
                    url: "https://www.youtube.com/watch?v=8N1BxHgsoOw"
                  },
                  {
                    id: 2,
                    title: "Newton's Laws of Motion",
                    desc: "Understanding classical mechanics and forces.",
                    thumb: "https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?auto=format&fit=crop&w=300&q=80",
                    watchTime: "1h 45m",
                    url: "https://www.youtube.com/watch?v=ou97kXEMH0c"
                  },
                  {
                    id: 3,
                    title: "Fluid Mechanics Basics",
                    desc: "Principles of fluids in motion and at rest.",
                    thumb: "https://images.unsplash.com/photo-1541336032412-2048a678540d?auto=format&fit=crop&w=300&q=80",
                    watchTime: "1h 20m",
                    url: "https://www.youtube.com/watch?v=b5SqYoO4VXI"
                  }
                ].map((video, index) => (
                  <a 
                    key={video.id} 
                    href={video.url}
                    target="_blank"
                    rel="noreferrer"
                    style={{ 
                      display: "flex", 
                      flexDirection: index === 0 ? "column" : "row",
                      gap: "16px", 
                      padding: "12px", 
                      background: "var(--bg-secondary)", 
                      borderRadius: "var(--radius-md)", 
                      alignItems: index === 0 ? "stretch" : "center",
                      textDecoration: "none",
                      transition: "all 0.2s ease",
                      cursor: "pointer"
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.transform = "translateY(-4px)";
                      e.currentTarget.style.boxShadow = "0 0 16px rgba(212, 175, 55, 0.4)";
                      e.currentTarget.style.borderColor = "rgba(212, 175, 55, 0.5)";
                      e.currentTarget.querySelector('h4')!.style.color = "var(--accent-gold)";
                      e.currentTarget.querySelector('h4')!.style.textShadow = "0 0 8px rgba(212, 175, 55, 0.4)";
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "none";
                      e.currentTarget.style.borderColor = "transparent";
                      e.currentTarget.querySelector('h4')!.style.color = "var(--text-primary)";
                      e.currentTarget.querySelector('h4')!.style.textShadow = "none";
                    }}
                  >
                    <img 
                      src={video.thumb} 
                      alt={video.title} 
                      style={{ 
                        width: index === 0 ? "100%" : "120px", 
                        height: index === 0 ? "160px" : "80px", 
                        borderRadius: "8px", 
                        objectFit: "cover" 
                      }} 
                    />
                    <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                      <h4 style={{ margin: 0, fontSize: index === 0 ? "1.1rem" : "0.875rem", fontWeight: 600, color: "var(--text-primary)", transition: "all 0.2s ease" }}>{video.title}</h4>
                      <p style={{ margin: "4px 0", fontSize: index === 0 ? "0.875rem" : "0.75rem", color: "var(--text-secondary)" }}>{video.desc}</p>
                      <span style={{ fontSize: "0.6875rem", color: "var(--accent-learner)", fontWeight: 500 }}>Watched: {video.watchTime}</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Right Column (XAI Card) */}
            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">Prediction & Explanation</div>
                  <div className="card-subtitle">Feature-level SHAP analysis {yaiData && "(via YAI SDK)"}</div>
                </div>
                <RiskBadge risk={effectiveRisk} />
              </div>

              {/* Narration */}
              <div style={{ display: "flex", flexDirection: "column", gap: "12px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", padding: "16px", marginBottom: "20px", borderLeft: `3px solid var(--accent-learner)` }}>
                <p style={{ fontSize: "0.875rem", lineHeight: 1.7, whiteSpace: "pre-line", color: "var(--text-secondary)" }}>{narration}</p>
              </div>

              {/* SHAP Waterfall */}
              <div className="shap-bar-container">
                {sorted.slice(0, 8).map(([feat, val]) => (
                  <SHAPBar key={feat} feature={feat} value={val} maxAbs={maxAbs} />
                ))}
              </div>
            </div>
          </div>
    </div>
  );
}
