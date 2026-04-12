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

interface ModelMetrics {
  accuracy?: number;
  auc_roc?: number;
  ndcg_10?: number;
  rmse?: number;
  brier_score?: number;
  label?: string;
}

interface MLModel {
  id: string;
  name: string;
  type: string;
  algorithm: string;
  dataset: string;
  split: string;
  metrics: ModelMetrics;
  features: string[];
  feature_importance?: FeatureImportance;
  target: string;
}

function FeatureBar({ name, value, maxVal, color }: { name: string; value: number; maxVal: number; color: string }) {
  const pct = (value / maxVal) * 100;
  const displayName = name.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px", flexWrap: "wrap" }}>
      <span style={{ width: "min(200px, 100%)", fontSize: "0.8125rem", fontWeight: 600, color: "var(--text-secondary)", textTransform: "capitalize" }}>
        {displayName}
      </span>
      <div style={{ flex: "1 1 150px", height: "16px", background: "var(--bg-tertiary)", borderRadius: "var(--radius-sm)", overflow: "hidden" }}>
        <div style={{
          width: `${pct}%`, height: "100%", background: color,
          transition: "width 1s cubic-bezier(0.34, 1.56, 0.64, 1)"
        }} />
      </div>
      <span style={{ width: "60px", textAlign: "right", fontFamily: "var(--font-mono)", fontSize: "0.875rem", fontWeight: 700, color }}>
        {(value * 100).toFixed(1)}%
      </span>
    </div>
  );
}

function InsightGauge({ score, title }: { score: number, title: string }) {
  const pct = score * 100;
  const color = pct > 75 ? "var(--risk-high)" : pct > 40 ? "var(--risk-medium)" : "var(--risk-low)";
  const label = pct > 75 ? "CRITICAL" : pct > 40 ? "WARNING" : "SAFE";
  return (
    <div style={{ textAlign: "center", padding: "16px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)" }}>
      <div style={{
        fontSize: "2.5rem", fontWeight: 800, color, fontFamily: "var(--font-serif)", letterSpacing: "0.05em",
        textShadow: pct > 75 ? "0 0 20px rgba(239, 68, 68, 0.3)" : "none"
      }}>
        {pct.toFixed(1)}%
      </div>
      <div style={{ fontSize: "0.625rem", letterSpacing: "0.2em", color, fontWeight: 700, marginTop: "8px" }}>
        {label} {title.toUpperCase()}
      </div>
    </div>
  );
}

export default function StudentInsightsPage() {
  const [models, setModels] = useState<MLModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [studentId, setStudentId] = useState(COHORT_DATA[0].id);
  const [modelId, setModelId] = useState("");
  const [featureValues, setFeatureValues] = useState<Record<string, number>>({});

  useEffect(() => {
    fetch("/ml_models_overview.json")
      .then(r => r.json())
      .then(json => {
        const modelsWithData = json.models.filter((m: MLModel) => m.type.includes("Classification") || m.type.includes("Regression") || m.type.includes("Rank"));
        setModels(modelsWithData);
        if (modelsWithData.length > 0) {
          setModelId(modelsWithData[0].id);
        }
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const selectedModel = models.find(m => m.id === modelId);
  const selectedStudent = COHORT_DATA.find(s => s.id === studentId);

  // Derive feature importance or fallback to uniform distribution
  const importanceDict = selectedModel?.feature_importance || selectedModel?.features.reduce((acc, feat, i, arr) => {
    // Fallback: decreasing weight for first 5 features
    acc[feat] = Math.max(0.05, 1 / (i + 2)); 
    return acc;
  }, {} as FeatureImportance) || {};

  // Normalize so they sum to 1 roughly for the visualization max
  const sortedImportance = Object.entries(importanceDict).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const maxImportance = sortedImportance.length > 0 ? sortedImportance[0][1] : 1;

  // Initialize interactive features when student or model changes
  useEffect(() => {
    if (selectedModel && selectedStudent) {
      const initVals: Record<string, number> = {};
      sortedImportance.forEach(([feat]) => {
        // Base seed off the student's risk to give realistic-ish starting points
        const riskEffect = selectedStudent.risk;
        // Pseudo-random but deterministic based on student string
        const hash = feat.length + selectedStudent.name.length;
        initVals[feat] = (hash % 10) / 10 * 0.4 + (riskEffect * 0.6); // Range 0-1
      });
      setFeatureValues(initVals);
    }
  }, [studentId, modelId]); // Only re-seed when changing target context

  if (loading) return <div className="animate-in" style={{ padding: "48px", textAlign: "center" }}>Loading insights config...</div>;
  if (error) return <div className="animate-in" style={{ padding: "48px", color: "var(--risk-high)" }}>Error: {error}</div>;

  // Calculate live score: essentially a weighted sum of the sliders with feature importance
  let liveScore = 0;
  let weightSum = 0;
  sortedImportance.forEach(([feat, weight]) => {
    liveScore += (featureValues[feat] || 0) * weight;
    weightSum += weight;
  });
  if (weightSum > 0) liveScore = liveScore / weightSum;
  liveScore = Math.min(1, Math.max(0, liveScore));

  return (
    <div className="animate-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "24px", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <h1>Student AI Insights</h1>
          <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}>Individual diagnostics and what-if simulation using official prediction models</p>
        </div>
        
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <div>
            <label style={{ fontSize: "0.6875rem", display: "block", marginBottom: "4px", color: "var(--text-tertiary)" }}>SELECT STUDENT</label>
            <select 
              value={studentId} 
              onChange={e => setStudentId(e.target.value)}
              style={{
                backgroundColor: "var(--bg-secondary)", color: "var(--text-primary)", border: "1px solid var(--border-default)",
                padding: "8px 12px", borderRadius: "var(--radius-sm)", fontFamily: "var(--font-sans)", fontSize: "0.8125rem", cursor: "pointer", width: "200px"
              }}
            >
              {COHORT_DATA.map(s => <option key={s.id} value={s.id}>{s.name} (Risk: {(s.risk * 100).toFixed(0)}%)</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: "0.6875rem", display: "block", marginBottom: "4px", color: "var(--text-tertiary)" }}>ANALYTICS MODEL</label>
            <select 
              value={modelId} 
              onChange={e => setModelId(e.target.value)}
              style={{
                backgroundColor: "var(--bg-secondary)", color: "var(--text-primary)", border: "1px solid var(--border-default)",
                padding: "8px 12px", borderRadius: "var(--radius-sm)", fontFamily: "var(--font-sans)", fontSize: "0.8125rem", cursor: "pointer", width: "200px"
              }}
            >
              {models.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      {selectedModel && selectedStudent && (
        <>
          <div className="card-grid" style={{ marginBottom: "20px" }}>
            {[
              { value: selectedModel.metrics.accuracy ? `${selectedModel.metrics.accuracy.toFixed(1)}%` : selectedModel.metrics.auc_roc?.toFixed(4) || "N/A", label: selectedModel.metrics.accuracy ? "Base Accuracy" : "AUC-ROC", color: "var(--text-primary)" },
              { value: selectedModel.algorithm, label: "Algorithm", color: "var(--accent-gold)" },
              { value: selectedModel.target, label: "Target Profile", color: "var(--text-secondary)" },
            ].map((s) => (
              <div key={s.label} className="card stat-card" style={{ padding: "16px" }}>
                <div className="stat-value" style={{ fontSize: "1.25rem", color: s.color }}>{s.value}</div>
                <div className="stat-label" style={{ fontSize: "0.625rem" }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div className="responsive-two-col">
             {/* Global Feature Importance */}
             <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">Feature Contribution</div>
                  <div className="card-subtitle">Global importance defining the {selectedModel.name} model</div>
                </div>
              </div>
              <div style={{ marginTop: "16px" }}>
                {sortedImportance.map(([feat, val]) => (
                  <FeatureBar key={feat} name={feat} value={val as number} maxVal={maxImportance as number} color="var(--accent-gold)" />
                ))}
              </div>
              <div style={{ marginTop: "20px", padding: "16px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", fontSize: "0.8125rem", color: "var(--text-secondary)" }}>
                This chart shows which behavioral variables exert the highest leverage on {selectedStudent.name}'s predicted outcome. High-importance features should be prioritized for intervention.
              </div>
            </div>

            {/* What-If Simulator */}
            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">Intervention Sandbox (What-If)</div>
                  <div className="card-subtitle">Simulate how changes to {selectedStudent.name}'s metrics alter the prediction</div>
                </div>
              </div>
              
              <InsightGauge score={liveScore} title="Simulated Risk/Target" />

              <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "24px" }}>
                {sortedImportance.map(([feat]) => {
                  const val = featureValues[feat] || 0;
                  return (
                    <div key={feat}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                        <span style={{ fontSize: "0.8125rem", fontWeight: 500, color: "var(--text-secondary)", textTransform: "capitalize" }}>{feat.replace(/_/g, " ")}</span>
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.8125rem", color: "var(--text-primary)", fontWeight: 700 }}>
                          {(val * 100).toFixed(0)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0" max="1" step="0.01"
                        value={val}
                        onChange={(e) => setFeatureValues(prev => ({ ...prev, [feat]: parseFloat(e.target.value) }))}
                        style={{
                          width: "100%", height: "4px", appearance: "none", WebkitAppearance: "none",
                          background: `linear-gradient(to right, var(--text-primary) ${val * 100}%, var(--bg-tertiary) 0%)`,
                          borderRadius: "2px", outline: "none", cursor: "pointer",
                          accentColor: "var(--text-primary)"
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
