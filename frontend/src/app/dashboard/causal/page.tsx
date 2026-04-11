"use client";

const CAUSAL_NODES = [
  { id: "sessions", label: "Sessions/Week", x: 100, y: 200 },
  { id: "quiz_score", label: "Quiz Score", x: 300, y: 100 },
  { id: "streak", label: "Streak Days", x: 100, y: 350 },
  { id: "knowledge_gaps", label: "Knowledge Gaps", x: 500, y: 200 },
  { id: "topics_mastered", label: "Topics Mastered", x: 300, y: 300 },
  { id: "peer_interaction", label: "Peer Interaction", x: 100, y: 500 },
  { id: "dropout_risk", label: "Dropout Risk", x: 700, y: 300 },
  { id: "mastery", label: "Mastery Level", x: 500, y: 400 },
];

const CAUSAL_EDGES = [
  { from: "sessions", to: "quiz_score", type: "causal", effect: 0.24 },
  { from: "sessions", to: "streak", type: "causal", effect: 0.38 },
  { from: "quiz_score", to: "topics_mastered", type: "causal", effect: 0.31 },
  { from: "knowledge_gaps", to: "dropout_risk", type: "causal", effect: 0.42 },
  { from: "topics_mastered", to: "mastery", type: "causal", effect: 0.55 },
  { from: "streak", to: "dropout_risk", type: "causal", effect: -0.28 },
  { from: "peer_interaction", to: "quiz_score", type: "correlational", effect: 0.15 },
  { from: "mastery", to: "dropout_risk", type: "causal", effect: -0.35 },
  { from: "sessions", to: "dropout_risk", type: "causal", effect: -0.22 },
];

export default function CausalPage() {
  return (
    <div className="animate-in">
      <h1>Causal DAG</h1>
      <p style={{ fontSize: "0.875rem", marginBottom: "24px" }}>Causal vs correlational relationships between learner features (DoWhy-powered)</p>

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

            {/* Edges */}
            {CAUSAL_EDGES.map((e, i) => {
              const from = CAUSAL_NODES.find((n) => n.id === e.from)!;
              const to = CAUSAL_NODES.find((n) => n.id === e.to)!;
              const isCausal = e.type === "causal";
              return (
                <g key={i}>
                  <line
                    x1={from.x + 50} y1={from.y + 15}
                    x2={to.x - 10} y2={to.y + 15}
                    stroke={isCausal ? "#7c3aed" : "#d4d4d4"}
                    strokeWidth={isCausal ? 2 : 1}
                    strokeDasharray={isCausal ? "none" : "6 4"}
                    markerEnd={`url(#arrow-${isCausal ? "causal" : "corr"})`}
                  />
                  <text
                    x={(from.x + to.x) / 2 + 30}
                    y={(from.y + to.y) / 2 + 10}
                    fontSize="10"
                    fill={isCausal ? "#7c3aed" : "#a3a3a3"}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {e.effect > 0 ? "+" : ""}{e.effect.toFixed(2)}
                  </text>
                </g>
              );
            })}

            {/* Nodes */}
            {CAUSAL_NODES.map((n) => (
              <g key={n.id}>
                <rect
                  x={n.x} y={n.y}
                  width={120} height={30}
                  rx={6}
                  fill={n.id === "dropout_risk" ? "#0a0a0a" : "#fff"}
                  stroke={n.id === "dropout_risk" ? "#0a0a0a" : "#d4d4d4"}
                  strokeWidth={1.5}
                />
                <text
                  x={n.x + 60} y={n.y + 19}
                  textAnchor="middle"
                  fontSize="11"
                  fontFamily="Inter, sans-serif"
                  fontWeight={n.id === "dropout_risk" ? 700 : 500}
                  fill={n.id === "dropout_risk" ? "#fff" : "#0a0a0a"}
                >
                  {n.label}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* Legend + Edge List */}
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

          <div className="card" style={{ padding: "16px", flex: 1 }}>
            <div className="card-title" style={{ marginBottom: "12px" }}>Causal Effects</div>
            {CAUSAL_EDGES.filter((e) => e.type === "causal").sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect)).map((e, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid var(--border-subtle)", fontSize: "0.8125rem" }}>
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
