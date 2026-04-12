"use client";
import { useState, useEffect } from "react";

const COHORT_DATA = [
  { id: "usr_0001", name: "Alex Chen", risk: 0.92, trend: "↗", sessions: 1, quiz: 38, gap: 47, topic: "Foundational_Review" },
  { id: "usr_0042", name: "Maria Garcia", risk: 0.78, trend: "→", sessions: 3, quiz: 55, gap: 22, topic: "Concept_Connections" },
  { id: "usr_0087", name: "James Wilson", risk: 0.65, trend: "↘", sessions: 4, quiz: 62, gap: 18, topic: "Skill_Practice" },
  { id: "usr_0123", name: "Priya Sharma", risk: 0.52, trend: "↘", sessions: 5, quiz: 71, gap: 11, topic: "Skill_Practice" },
  { id: "usr_0156", name: "David Kim", risk: 0.41, trend: "↘", sessions: 5, quiz: 74, gap: 9, topic: "Advanced_Topics" },
  { id: "usr_0189", name: "Sarah Johnson", risk: 0.28, trend: "→", sessions: 6, quiz: 82, gap: 5, topic: "Advanced_Topics" },
  { id: "usr_0201", name: "Tom Brown", risk: 0.15, trend: "↘", sessions: 7, quiz: 91, gap: 2, topic: "Advanced_Topics" },
];

interface FeatureImportance {
  [key: string]: number;
}
interface MLModel {
  id: string;
  name: string;
  type: string;
  algorithm: string;
  target: string;
  features: string[];
  feature_importance?: FeatureImportance;
}

function InsightGauge({ score, title }: { score: number, title: string }) {
  const pct = score * 100;
  const color = pct > 75 ? "var(--risk-high)" : pct > 40 ? "var(--risk-medium)" : "var(--risk-low)";
  const label = pct > 75 ? "CRITICAL" : pct > 40 ? "WARNING" : "SAFE";
  return (
    <div style={{ textAlign: "center", padding: "16px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", flex: 1, minWidth: "160px" }}>
      <div style={{
        fontSize: "2rem", fontWeight: 800, color, fontFamily: "var(--font-serif)", letterSpacing: "0.05em",
        textShadow: pct > 75 ? "0 0 20px rgba(239, 68, 68, 0.3)" : "none"
      }}>
        {pct.toFixed(1)}%
      </div>
      <div style={{ fontSize: "0.625rem", letterSpacing: "0.15em", color, fontWeight: 700, marginTop: "8px", textTransform: "uppercase" }}>
        {label}
      </div>
      <div style={{ fontSize: "0.6875rem", color: "var(--text-secondary)", marginTop: "4px" }}>
        {title}
      </div>
    </div>
  );
}

function ModelSandbox({ model, student }: { model: MLModel, student: any }) {
  const importanceDict = model.feature_importance || model.features.reduce((acc, feat, i) => {
    acc[feat] = Math.max(0.05, 1 / (i + 2)); 
    return acc;
  }, {} as FeatureImportance);

  const sortedImportance = Object.entries(importanceDict).sort((a, b) => b[1] - a[1]).slice(0, 5);
  
  const [featureValues, setFeatureValues] = useState<Record<string, number>>(() => {
    const initVals: Record<string, number> = {};
    sortedImportance.forEach(([feat]) => {
      const riskEffect = student.risk;
      const hash = feat.length + student.name.length;
      initVals[feat] = (hash % 10) / 10 * 0.4 + (riskEffect * 0.6);
    });
    return initVals;
  });

  let liveScore = 0;
  let weightSum = 0;
  sortedImportance.forEach(([feat, weight]) => {
    liveScore += (featureValues[feat] || 0) * weight;
    weightSum += weight;
  });
  if (weightSum > 0) liveScore = liveScore / weightSum;
  liveScore = Math.min(1, Math.max(0, liveScore));

  return (
    <div style={{ display: "flex", gap: "24px", alignItems: "center", padding: "24px", borderBottom: "1px solid var(--border-subtle)", flexWrap: "wrap" }}>
      <InsightGauge score={liveScore} title={model.name} />
      
      <div style={{ flex: 2, minWidth: "250px", display: "flex", flexDirection: "column", gap: "12px" }}>
        {sortedImportance.map(([feat]) => {
          const val = featureValues[feat] || 0;
          return (
            <div key={feat}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                <span style={{ fontSize: "0.75rem", fontWeight: 500, color: "var(--text-secondary)", textTransform: "capitalize" }}>{feat.replace(/_/g, " ")}</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--text-primary)", fontWeight: 700 }}>
                  {(val * 100).toFixed(0)}
                </span>
              </div>
              <input
                type="range" min="0" max="1" step="0.01" value={val}
                onChange={(e) => setFeatureValues(prev => ({ ...prev, [feat]: parseFloat(e.target.value) }))}
                style={{
                  width: "100%", height: "4px", appearance: "none", WebkitAppearance: "none",
                  background: `linear-gradient(to right, var(--text-primary) ${val * 100}%, var(--bg-tertiary) 0%)`,
                  borderRadius: "2px", outline: "none", cursor: "pointer", accentColor: "var(--text-primary)"
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function CohortPage() {
  const [models, setModels] = useState<MLModel[]>([]);
  const [selectedLearner, setSelectedLearner] = useState<any>(null);

  useEffect(() => {
    fetch("/ml_models_overview.json")
      .then(r => r.json())
      .then(json => {
        const filtered = json.models.filter((m: MLModel) => m.type.includes("Classification") || m.type.includes("Regression") || m.type.includes("Rank"));
        setModels(filtered);
      })
      .catch(console.error);
  }, []);

  const avgRisk = COHORT_DATA.reduce((s, d) => s + d.risk, 0) / COHORT_DATA.length;
  const atRisk = COHORT_DATA.filter((d) => d.risk > 0.5).length;

  return (
    <div className="animate-in">
      <h1>Cohort Overview</h1>
      <p style={{ fontSize: "0.875rem", marginBottom: "24px", color: "var(--text-secondary)" }}>
        Instructor view — aggregate risk insights and individual learner drill-down. Click a learner row to launch the full xAI diagnostic modal across all prediction models.
      </p>

      <div className="card-grid" style={{ marginBottom: "20px" }}>
        {[
          { value: COHORT_DATA.length, label: "Total Learners", color: "var(--text-primary)" },
          { value: atRisk, label: "At Risk (>50%)", color: "var(--risk-high)" },
          { value: `${(avgRisk * 100).toFixed(0)}%`, label: "Avg Risk Score", color: avgRisk > 0.5 ? "var(--risk-high)" : "var(--risk-medium)" },
          { value: "0.78", label: "Avg Trust Score", color: "var(--trust-high)" },
        ].map((s) => (
          <div key={s.label} className="card stat-card">
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-title" style={{ marginBottom: "16px" }}>Learner Risk Table</div>
        <div className="table-responsive" style={{ overflowX: "auto", width: "100%" }}>
          <table className="data-table" style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th>Learner</th>
                <th>Risk</th>
                <th>Trend</th>
                <th>Sessions</th>
                <th>Quiz Avg</th>
                <th>Gaps</th>
                <th>Recommendation</th>
              </tr>
            </thead>
            <tbody>
              {COHORT_DATA.map((d) => (
                <tr 
                  key={d.id} 
                  onClick={() => setSelectedLearner(d)}
                  style={{ cursor: "pointer", transition: "background 0.2s" }}
                  onMouseEnter={(e) => e.currentTarget.style.background = "var(--bg-hover)"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                >
                  <td>
                    <div style={{ fontWeight: 500, color: "var(--text-primary)" }}>{d.name}</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-tertiary)" }}>{d.id}</div>
                  </td>
                  <td>
                    <span className={`badge badge-risk-${d.risk > 0.7 ? "high" : d.risk > 0.4 ? "medium" : "low"}`}>
                      {(d.risk * 100).toFixed(0)}%
                    </span>
                  </td>
                  <td style={{ fontSize: "1.25rem" }}>{d.trend}</td>
                  <td className="text-mono">{d.sessions}/wk</td>
                  <td className="text-mono">{d.quiz}%</td>
                  <td className="text-mono">{d.gap}</td>
                  <td>
                    <span style={{ fontSize: "0.75rem", padding: "2px 8px", background: "var(--bg-tertiary)", borderRadius: "var(--radius-full)", color: "var(--text-secondary)" }}>
                      {d.topic.replace(/_/g, " ")}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* xAI What-If Modal Overlay */}
      {selectedLearner && (
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0, 
          background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)",
          zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px"
        }}>
          <div className="card animate-in" style={{ 
            width: "100%", maxWidth: "800px", maxHeight: "90vh", overflowY: "auto", 
            background: "var(--bg-primary)", padding: 0, border: "1px solid var(--border-default)", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.4)"
          }}>
            <div style={{ position: "sticky", top: 0, background: "var(--bg-card)", padding: "20px 24px", borderBottom: "1px solid var(--border-default)", display: "flex", justifyContent: "space-between", alignItems: "center", zIndex: 10 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: "1.125rem" }}>{selectedLearner.name}'s xAI Analysis</h2>
                <div style={{ fontSize: "0.8125rem", color: "var(--text-secondary)", marginTop: "4px" }}>Multi-model What-If Sandbox</div>
              </div>
              <button 
                onClick={() => setSelectedLearner(null)}
                style={{ background: "transparent", border: "none", color: "var(--text-primary)", fontSize: "1.5rem", cursor: "pointer", padding: "0 8px" }}
              >
                &times;
              </button>
            </div>
            
            <div style={{ display: "flex", flexDirection: "column" }}>
              {models.length === 0 ? (
                <div style={{ padding: "48px", textAlign: "center", color: "var(--text-tertiary)" }}>Loading remote models...</div>
              ) : (
                models.map(model => (
                  <ModelSandbox key={model.id} model={model} student={selectedLearner} />
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
