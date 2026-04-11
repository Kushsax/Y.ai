"use client";
import { useState, useEffect } from "react";
import { yaiApi } from "@/lib/yai-api";
import type { CausalDAG, CausalEdge } from "@/lib/yai-api";

export default function CausalPage() {
  const [dag, setDag] = useState<CausalDAG | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedEdge, setSelectedEdge] = useState<CausalEdge | null>(null);

  useEffect(() => {
    yaiApi.causal.dag()
      .then(setDag)
      .catch(() => setDag(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="animate-in" style={{ padding: "48px", color: "var(--accent-gold)" }}>Loading causal graph from YAI SDK...</div>;

  if (!dag) return (
    <div className="animate-in">
      <h1>Causal DAG</h1>
      <div className="card" style={{ textAlign: "center", padding: "48px", marginTop: "24px" }}>
        <h3>Causal graph unavailable</h3>
        <p style={{ fontSize: "0.875rem", color: "var(--text-tertiary)", marginTop: "8px" }}>Start the YAI API server.</p>
      </div>
    </div>
  );

  return (
    <div className="animate-in">
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
        <div>
          <h1>Causal DAG</h1>
          <p style={{ fontSize: "0.875rem" }}>Causal vs correlational relationships between learner features (DoWhy-powered)</p>
        </div>
        <span style={{ fontSize: "0.6875rem", padding: "4px 10px", background: "rgba(212,175,55,0.15)", color: "var(--accent-gold)", fontWeight: 700 }}>
          YAI SDK LIVE
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "20px" }}>
        <div className="card" style={{ padding: 0 }}>
          <svg viewBox="0 0 850 550" style={{ width: "100%", height: "500px" }}>
            <defs>
              <marker id="arrow-causal" viewBox="0 0 10 6" refX="10" refY="3" markerWidth="10" markerHeight="6" orient="auto">
                <path d="M 0 0 L 10 3 L 0 6 Z" fill="#7c3aed" />
              </marker>
              <marker id="arrow-corr" viewBox="0 0 10 6" refX="10" refY="3" markerWidth="10" markerHeight="6" orient="auto">
                <path d="M 0 0 L 10 3 L 0 6 Z" fill="#d4d4d4" />
              </marker>
            </defs>

            {dag.edges.map((e, i) => {
              const from = dag.nodes.find((n) => n.id === e.from);
              const to = dag.nodes.find((n) => n.id === e.to);
              if (!from || !to) return null;
              const isCausal = e.type === "causal";
              const isSelected = selectedEdge === e;
              return (
                <g key={i} onClick={() => setSelectedEdge(isSelected ? null : e)} style={{ cursor: "pointer" }}>
                  <line x1={from.x + 60} y1={from.y + 15} x2={to.x - 5} y2={to.y + 15}
                    stroke={isSelected ? "#d4af37" : isCausal ? "#7c3aed" : "#d4d4d4"}
                    strokeWidth={isSelected ? 3 : isCausal ? 2 : 1}
                    strokeDasharray={isCausal ? "none" : "6 4"}
                    markerEnd={`url(#arrow-${isCausal ? "causal" : "corr"})`} />
                  <text x={(from.x + to.x) / 2 + 30} y={(from.y + to.y) / 2 + 10}
                    fontSize="10" fill={isSelected ? "#d4af37" : isCausal ? "#7c3aed" : "#a3a3a3"} fontFamily="JetBrains Mono, monospace">
                    {e.effect > 0 ? "+" : ""}{e.effect.toFixed(2)}
                  </text>
                </g>
              );
            })}

            {dag.nodes.map((n) => (
              <g key={n.id}>
                <rect x={n.x} y={n.y} width={120} height={30} rx={6}
                  fill={n.isOutcome ? "#0a0a0a" : "#fff"}
                  stroke={n.isOutcome ? "#d4af37" : "#d4d4d4"} strokeWidth={1.5} />
                <text x={n.x + 60} y={n.y + 19} textAnchor="middle" fontSize="11"
                  fontFamily="Inter, sans-serif" fontWeight={n.isOutcome ? 700 : 500}
                  fill={n.isOutcome ? "#d4af37" : "#0a0a0a"}>
                  {n.label}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div className="card" style={{ padding: "16px" }}>
            <div className="card-title" style={{ marginBottom: "12px" }}>Legend</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div style={{ width: "24px", height: "2px", background: "#7c3aed" }} />
                <span style={{ fontSize: "0.8125rem" }}>Causal (do-calculus)</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div style={{ width: "24px", height: "2px", background: "#d4d4d4", borderTop: "1px dashed #d4d4d4" }} />
                <span style={{ fontSize: "0.8125rem" }}>Correlational</span>
              </div>
            </div>
          </div>

          {selectedEdge && (
            <div className="card" style={{ padding: "16px", borderColor: "var(--accent-gold)" }}>
              <div className="card-title" style={{ marginBottom: "8px" }}>Selected Edge</div>
              <div style={{ fontSize: "0.875rem", marginBottom: "4px" }}>
                {selectedEdge.from.replace(/_/g, " ")} → {selectedEdge.to.replace(/_/g, " ")}
              </div>
              <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
                <span className={`badge badge-risk-${selectedEdge.type === "causal" ? "medium" : "low"}`}>{selectedEdge.type}</span>
                {selectedEdge.isSignificant && <span className="badge badge-risk-high">Significant</span>}
              </div>
              <div className="text-mono" style={{ fontSize: "1.25rem", fontWeight: 800, color: selectedEdge.effect > 0 ? "var(--shap-positive)" : "var(--risk-low)" }}>
                {selectedEdge.effect > 0 ? "+" : ""}{selectedEdge.effect.toFixed(4)}
              </div>
            </div>
          )}

          <div className="card" style={{ padding: "16px", flex: 1 }}>
            <div className="card-title" style={{ marginBottom: "12px" }}>Causal Effects</div>
            {dag.edges.filter((e) => e.type === "causal").sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect)).map((e, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid var(--border-subtle)", fontSize: "0.8125rem", cursor: "pointer" }}
                onClick={() => setSelectedEdge(e)}>
                <span>{e.from.replace(/_/g, " ")} → {e.to.replace(/_/g, " ")}</span>
                <span className="text-mono" style={{ color: e.effect > 0 ? "var(--shap-positive)" : "var(--shap-negative)", fontWeight: 600 }}>
                  {e.effect > 0 ? "+" : ""}{e.effect.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
