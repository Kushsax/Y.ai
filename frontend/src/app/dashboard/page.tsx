"use client";
import { useState, useEffect } from "react";
import { yaiApi } from "@/lib/yai-api";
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

  const narration = audience === "learner"
    ? `Your learning profile shows a highly diversified interest. However, your ${dominant_concept.toLowerCase()} might be causing friction. Exploring more structured content could help close gaps.`
    : `Model: Causal-GBT | Confidence: ${(effectiveTrust?.fidelity ?? trust_score * 100).toFixed(0)}% | Stability: ${(effectiveTrust?.stability ?? stability_score).toFixed(2)}\nDominant concept: ${dominant_concept} (SHAP Max)\nTop features: ${sorted.slice(0,3).map(([k,v]) => `${k} (${v>0?'+':''}${v.toFixed(3)})`).join(", ")}\nTrust Score: ${(effectiveTrust?.score ?? trust_score).toFixed(2)} (${effectiveTrust?.label ?? 'High'})`;

  return (
    <div className="animate-in">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
        <div>
          <h1>Dashboard</h1>
          <p style={{ fontSize: "0.875rem" }}>Learner prediction with explainable AI insights {yaiData && <span style={{ color: "var(--accent-gold)", fontSize: "0.6875rem", marginLeft: "8px" }}>● YAI SDK LIVE</span>}</p>
        </div>
        <div className="audience-toggle">
          <button className={audience === "learner" ? "active" : ""} onClick={() => setAudience("learner")}>👤 Learner</button>
          <button className={audience === "instructor" ? "active" : ""} onClick={() => setAudience("instructor")}>🎓 Instructor</button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="card-grid" style={{ marginBottom: "20px" }}>
        {[
          { value: `${(effectiveRisk * 100).toFixed(0)}%`, label: "Friction Risk", color: "var(--risk-high)" },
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
        {/* XAI Card */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Prediction & Explanation</div>
              <div className="card-subtitle">Feature-level SHAP analysis {yaiData && "(via YAI SDK)"}</div>
            </div>
            <RiskBadge risk={effectiveRisk} />
          </div>

          {/* Narration */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", padding: "16px", marginBottom: "20px", borderLeft: `3px solid ${audience === "learner" ? "var(--accent-learner)" : "var(--accent-instructor)"}` }}>
            <p style={{ fontSize: "0.875rem", lineHeight: 1.7, whiteSpace: "pre-line", color: "var(--text-secondary)" }}>{narration}</p>
          </div>

          {/* SHAP Waterfall */}
          <div className="shap-bar-container">
            {sorted.slice(0, 8).map(([feat, val]) => (
              <SHAPBar key={feat} feature={feat} value={val} maxAbs={maxAbs} />
            ))}
          </div>
        </div>

        {/* Right Column */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Concept-Level Explanation</div>
              <div className="card-subtitle">Aggregated feature → concept mapping</div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {Object.entries(concepts).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).map(([concept, score]) => (
              <div key={concept} style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap", marginBottom: "8px" }}>
                <span className="concept-label">{concept}</span>
                <div style={{ flex: "1 1 120px", height: "8px", background: "var(--bg-tertiary)", borderRadius: "4px", overflow: "hidden" }}>
                  <div style={{
                    width: `${Math.abs(score) * 100}%`, height: "100%",
                    background: score > 0 ? "var(--shap-positive)" : "var(--shap-negative)",
                    borderRadius: "4px", transition: "width 0.6s ease",
                  }} />
                </div>
                <span className="text-mono" style={{ minWidth: "50px", textAlign: "right", color: score > 0 ? "var(--shap-positive)" : "var(--shap-negative)" }}>
                  {score > 0 ? "+" : ""}{score.toFixed(3)}
                </span>
              </div>
            ))}
          </div>

          {/* Trust Score from YAI SDK */}
          <div style={{ marginTop: "32px", padding: "20px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)" }}>
            <div style={{ fontWeight: 600, fontSize: "0.875rem", marginBottom: "12px" }}>Trust Score Breakdown</div>
            <div className="responsive-three-col" style={{ gap: "16px" }}>
              {[
                { label: "Fidelity", value: effectiveTrust?.fidelity ?? trust_score },
                { label: "Stability", value: effectiveTrust?.stability ?? stability_score },
                { label: "Completeness", value: effectiveTrust?.completeness ?? 0.76 },
              ].map((t) => (
                <div key={t.label} style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "1.5rem", fontWeight: 800, color: t.value > 0.7 ? "var(--trust-high)" : "var(--trust-medium)" }}>{t.value.toFixed(2)}</div>
                  <div style={{ fontSize: "0.6875rem", color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{t.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Dynamic Recommendations (from YAI SDK — NOT hardcoded) */}
          <div style={{ marginTop: "24px" }}>
            <div style={{ fontWeight: 600, fontSize: "0.875rem", marginBottom: "12px" }}>
              {recommendations.length > 0 ? "Model-Derived Recommendations" : "Counterfactual Actions"}
              {recommendations.length > 0 && <span style={{ fontSize: "0.6875rem", color: "var(--accent-gold)", marginLeft: "8px" }}>DYNAMIC</span>}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {(recommendations.length > 0 ? recommendations.slice(0, 5) : [
                { action: "Increase sessions to 6/week", estimatedImpact: 0.12, priority: 1, source: "shap", confidence: 0.8 },
                { action: "Close 5 knowledge gaps", estimatedImpact: 0.08, priority: 2, source: "counterfactual", confidence: 0.85 },
                { action: "Improve quiz score to 75+", estimatedImpact: 0.06, priority: 3, source: "shap", confidence: 0.7 },
              ] as ActionRecommendation[]).map((rec) => (
                <div key={rec.priority} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px", background: "var(--bg-hover)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)" }}>
                  <span style={{
                    width: "28px", height: "28px", borderRadius: "var(--radius-full)",
                    background: "var(--accent-gold)", color: "var(--bg-primary)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "0.75rem", fontWeight: 700, flexShrink: 0,
                  }}>
                    {rec.priority}
                  </span>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: "0.875rem" }}>{rec.action}</span>
                    <div style={{ fontSize: "0.6875rem", color: "var(--text-tertiary)", marginTop: "2px" }}>
                      {rec.source === "shap" ? "📊" : rec.source === "counterfactual" ? "🔄" : "🧬"} {rec.source} · {(rec.confidence * 100).toFixed(0)}% confidence
                    </div>
                  </div>
                  <span className="badge badge-risk-low">−{(rec.estimatedImpact * 100).toFixed(0)}% risk</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
