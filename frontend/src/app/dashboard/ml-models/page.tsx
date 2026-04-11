"use client";
import { useState, useEffect } from "react";

interface ModelMetrics {
  accuracy?: number;
  auc_roc?: number;
  ndcg_10?: number;
  rmse?: number;
  brier_score?: number;
  label?: string;
}

interface FeatureImportance {
  [key: string]: number;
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
  artifact: string;
  icon: string;
  color: string;
}

interface ModelsData {
  models: MLModel[];
}

function MetricPill({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "12px 16px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", minWidth: "90px" }}>
      <div style={{ fontSize: "1.25rem", fontWeight: 800, color, fontFamily: "var(--font-serif)" }}>{value}</div>
      <div style={{ fontSize: "0.625rem", letterSpacing: "0.15em", color: "var(--text-tertiary)", textTransform: "uppercase", marginTop: "4px" }}>{label}</div>
    </div>
  );
}

function FeatureTag({ name }: { name: string }) {
  return (
    <span style={{
      fontSize: "0.6875rem", padding: "3px 8px",
      background: "var(--bg-tertiary)", borderRadius: "var(--radius-full)",
      color: "var(--text-tertiary)", fontFamily: "var(--font-mono)",
      whiteSpace: "nowrap"
    }}>
      {name}
    </span>
  );
}

function ImportanceBar({ name, value, maxVal, color }: { name: string; value: number; maxVal: number; color: string }) {
  const pct = (value / maxVal) * 100;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
      <span style={{ width: "160px", fontSize: "0.75rem", color: "var(--text-secondary)", fontWeight: 500 }}>
        {name.replace(/_/g, " ")}
      </span>
      <div style={{ flex: 1, height: "16px", background: "var(--bg-tertiary)", overflow: "hidden" }}>
        <div style={{
          width: `${pct}%`, height: "100%",
          background: `linear-gradient(90deg, ${color} 0%, ${color}88 100%)`,
          transition: "width 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)"
        }} />
      </div>
      <span style={{ width: "50px", textAlign: "right", fontSize: "0.75rem", fontFamily: "var(--font-mono)", color, fontWeight: 700 }}>
        {(value * 100).toFixed(1)}%
      </span>
    </div>
  );
}

export default function MLModelsPage() {
  const [data, setData] = useState<ModelsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    fetch("/ml_models_overview.json")
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then((json) => { setData(json); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="animate-in" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "400px" }}>
        <div className="loading-pulse" style={{ textAlign: "center" }}>
          <div style={{ fontSize: "2rem", marginBottom: "8px" }}>⚙️</div>
          <p style={{ color: "var(--text-tertiary)" }}>Loading model registry...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="animate-in">
        <h1>ML Models</h1>
        <div className="card" style={{ textAlign: "center", padding: "48px", marginTop: "24px" }}>
          <h3>No model data found</h3>
          <p style={{ marginTop: "8px" }}>Run the export script to generate model metadata.</p>
        </div>
      </div>
    );
  }

  const models = data.models;
  const types = ["all", ...new Set(models.map(m => m.type))];
  const filtered = filter === "all" ? models : models.filter(m => m.type === filter);

  const totalModels = models.length;
  const avgAccuracy = models.filter(m => m.metrics.accuracy).reduce((sum, m) => sum + (m.metrics.accuracy || 0), 0) / models.filter(m => m.metrics.accuracy).length;
  const totalFeatures = new Set(models.flatMap(m => m.features)).size;

  return (
    <div className="animate-in">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
        <div>
          <h1>ML Models</h1>
          <p style={{ fontSize: "0.875rem" }}>Complete model registry — trained, evaluated, and persisted</p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="card-grid" style={{ marginBottom: "20px" }}>
        {[
          { value: totalModels.toString(), label: "Trained Models", color: "var(--accent-gold)" },
          { value: `${avgAccuracy.toFixed(1)}%`, label: "Avg Accuracy", color: "var(--text-primary)" },
          { value: totalFeatures.toString(), label: "Unique Features", color: "var(--accent-gold)" },
          { value: "8", label: "PKL Artifacts", color: "var(--text-secondary)" },
        ].map((s) => (
          <div key={s.label} className="card stat-card">
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
        {types.map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            style={{
              padding: "6px 16px",
              background: filter === t ? "var(--accent-gold)" : "var(--bg-tertiary)",
              color: filter === t ? "var(--bg-primary)" : "var(--text-secondary)",
              border: "none", cursor: "pointer",
              fontFamily: "var(--font-sans)", fontSize: "0.75rem",
              fontWeight: filter === t ? 700 : 400,
              letterSpacing: "0.1em", textTransform: "uppercase",
              transition: "all 0.2s ease"
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Model Cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {filtered.map((model) => {
          const isExpanded = expandedId === model.id;
          const hasImportance = model.feature_importance && Object.keys(model.feature_importance).length > 0;
          const sortedImportance = hasImportance
            ? Object.entries(model.feature_importance!).sort((a, b) => b[1] - a[1])
            : [];
          const maxImp = sortedImportance.length > 0 ? sortedImportance[0][1] : 1;

          return (
            <div
              key={model.id}
              className="card"
              style={{
                cursor: "pointer",
                borderLeft: `3px solid ${model.color}`,
                transition: "all 0.3s ease"
              }}
              onClick={() => setExpandedId(isExpanded ? null : model.id)}
            >
              <div style={{ display: "flex", alignItems: "start", gap: "16px" }}>
                {/* Icon */}
                <div style={{
                  width: "48px", height: "48px", display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "1.5rem", background: `${model.color}15`, borderRadius: "var(--radius-md)", flexShrink: 0
                }}>
                  {model.icon}
                </div>

                {/* Content */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <h3 style={{ fontSize: "1rem", fontWeight: 600 }}>{model.name}</h3>
                      <div style={{ display: "flex", gap: "8px", marginTop: "4px", flexWrap: "wrap" }}>
                        <span style={{ fontSize: "0.6875rem", padding: "2px 8px", background: `${model.color}20`, color: model.color, fontWeight: 600 }}>
                          {model.type}
                        </span>
                        <span style={{ fontSize: "0.6875rem", padding: "2px 8px", background: "var(--bg-tertiary)", color: "var(--text-tertiary)" }}>
                          {model.algorithm}
                        </span>
                        <span style={{ fontSize: "0.6875rem", padding: "2px 8px", background: "var(--bg-tertiary)", color: "var(--text-tertiary)" }}>
                          {model.split} split
                        </span>
                      </div>
                    </div>

                    {/* Metrics */}
                    <div style={{ display: "flex", gap: "8px" }}>
                      {model.metrics.accuracy && (
                        <MetricPill label="Accuracy" value={`${model.metrics.accuracy}%`} color={model.metrics.accuracy > 90 ? "var(--accent-gold)" : "var(--text-primary)"} />
                      )}
                      {model.metrics.auc_roc && (
                        <MetricPill label="AUC-ROC" value={model.metrics.auc_roc.toFixed(4)} color={model.metrics.auc_roc > 0.9 ? "var(--accent-gold)" : "var(--text-secondary)"} />
                      )}
                      {model.metrics.rmse && (
                        <MetricPill label={model.metrics.label || "RMSE"} value={model.metrics.rmse.toFixed(4)} color="var(--text-primary)" />
                      )}
                      {model.metrics.brier_score && (
                        <MetricPill label={model.metrics.label || "Brier"} value={model.metrics.brier_score.toFixed(4)} color="var(--accent-gold)" />
                      )}
                      {model.metrics.ndcg_10 && (
                        <MetricPill label="NDCG@10" value={model.metrics.ndcg_10.toFixed(4)} color="var(--accent-gold)" />
                      )}
                    </div>
                  </div>

                  <p style={{ fontSize: "0.8125rem", color: "var(--text-tertiary)", marginTop: "6px" }}>
                    {model.dataset} → <span style={{ color: "var(--text-secondary)" }}>{model.target}</span>
                  </p>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div style={{ marginTop: "16px", animation: "fadeIn 0.3s ease" }}>
                      {/* Features */}
                      <div style={{ marginBottom: "16px" }}>
                        <div style={{ fontWeight: 600, fontSize: "0.8125rem", marginBottom: "8px" }}>Input Features ({model.features.length})</div>
                        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                          {model.features.map((f) => <FeatureTag key={f} name={f} />)}
                        </div>
                      </div>

                      {/* Feature Importance */}
                      {hasImportance && (
                        <div style={{ padding: "16px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)" }}>
                          <div style={{ fontWeight: 600, fontSize: "0.8125rem", marginBottom: "12px" }}>Feature Importance</div>
                          {sortedImportance.map(([feat, val]) => (
                            <ImportanceBar key={feat} name={feat} value={val} maxVal={maxImp} color={model.color} />
                          ))}
                        </div>
                      )}

                      {/* Artifact */}
                      <div style={{ marginTop: "12px", padding: "10px 16px", background: "var(--bg-tertiary)", fontFamily: "var(--font-mono)", fontSize: "0.8125rem", color: "var(--text-tertiary)" }}>
                        📦 {model.artifact}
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
