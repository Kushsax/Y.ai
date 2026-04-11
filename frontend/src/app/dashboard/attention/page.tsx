"use client";
import { useState, useEffect } from "react";
import { yaiApi } from "@/lib/yai-api";
import type { AttentionData, AttentionHead } from "@/lib/yai-api";

export default function AttentionPage() {
  const [data, setData] = useState<{ attentionData: AttentionData; topFeatures: Record<string, { feature: string; weight: number }[]> } | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedLayer, setSelectedLayer] = useState(0);
  const [selectedHead, setSelectedHead] = useState(0);

  useEffect(() => {
    yaiApi.attention()
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="animate-in" style={{ padding: "48px", color: "var(--accent-gold)" }}>Loading attention visualization...</div>;

  if (!data) return (
    <div className="animate-in">
      <h1>Attention Visualization</h1>
      <div className="card" style={{ textAlign: "center", padding: "48px", marginTop: "24px" }}>
        <h3>Attention data unavailable</h3>
        <p style={{ fontSize: "0.875rem", color: "var(--text-tertiary)", marginTop: "8px" }}>Start the YAI API server.</p>
      </div>
    </div>
  );

  const { attentionData, topFeatures } = data;
  const activeHead = attentionData.heads.find(h => h.layerIndex === selectedLayer && h.headIndex === selectedHead) ?? attentionData.heads[0];

  const leftY = (i: number) => 30 + i * 28;
  const rightY = (j: number) => 30 + j * 28;
  const height = Math.max(attentionData.inputTokens.length, attentionData.outputTokens.length) * 28 + 40;

  return (
    <div className="animate-in">
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
        <div>
          <h1>Attention Visualization</h1>
          <p style={{ fontSize: "0.875rem" }}>BERTViz-inspired multi-head attention for the topic selection pipeline</p>
        </div>
        <span style={{ fontSize: "0.6875rem", padding: "4px 10px", background: "rgba(212,175,55,0.15)", color: "var(--accent-gold)", fontWeight: 700 }}>
          YAI SDK LIVE
        </span>
      </div>

      {/* Layer + Head Selector */}
      <div className="card" style={{ marginBottom: "20px", padding: "16px" }}>
        <div style={{ display: "flex", gap: "24px", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: "0.6875rem", color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "8px" }}>Layer</div>
            <div style={{ display: "flex", gap: "4px" }}>
              {[0, 1].map(l => (
                <button key={l} onClick={() => setSelectedLayer(l)} style={{
                  padding: "6px 16px", border: `1px solid ${l === selectedLayer ? "#d4af37" : "#262626"}`,
                  background: l === selectedLayer ? "#d4af37" : "transparent",
                  color: l === selectedLayer ? "#000" : "#a3a3a3", borderRadius: "9999px",
                  fontSize: "0.8125rem", fontWeight: 600, cursor: "pointer",
                }}>L{l}</button>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontSize: "0.6875rem", color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "8px" }}>Head</div>
            <div style={{ display: "flex", gap: "4px" }}>
              {[0, 1, 2, 3].map(h => (
                <button key={h} onClick={() => setSelectedHead(h)} style={{
                  padding: "6px 16px", border: `1px solid ${h === selectedHead ? "#d4af37" : "#262626"}`,
                  background: h === selectedHead ? "#d4af37" : "transparent",
                  color: h === selectedHead ? "#000" : "#a3a3a3", borderRadius: "9999px",
                  fontSize: "0.8125rem", fontWeight: 600, cursor: "pointer",
                }}>H{h}</button>
              ))}
            </div>
          </div>
          <div style={{ marginLeft: "auto", fontSize: "0.8125rem", color: "var(--text-secondary)" }}>
            <strong>{attentionData.modelName}</strong> · {attentionData.heads.length} heads
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: "20px" }}>
        {/* Attention Map */}
        <div className="card" style={{ padding: "24px" }}>
          <div className="card-title" style={{ marginBottom: "16px" }}>
            Attention Weights — Layer {selectedLayer}, Head {selectedHead}
          </div>
          <div style={{ overflow: "auto", maxHeight: "600px", width: "100%", paddingRight: "10px" }}>
            <svg style={{ minWidth: "500px", height: `${height}px`, overflow: "visible" }} viewBox={`0 0 600 ${height}`}>
              {attentionData.inputTokens.map((tok, i) => (
                <text key={`in-${i}`} x={130} y={leftY(i) + 4} textAnchor="end" fill="#a3a3a3"
                  style={{ fontSize: "11px", fontFamily: "monospace" }}>
                  {tok.replace(/_/g, " ")}
                </text>
              ))}
              {attentionData.outputTokens.map((tok, j) => (
                <text key={`out-${j}`} x={470} y={rightY(j) + 4} textAnchor="start" fill="#a3a3a3"
                  style={{ fontSize: "11px", fontFamily: "Inter, sans-serif" }}>
                  {tok}
                </text>
              ))}
              {activeHead && activeHead.weights.map((row, i) =>
                row.map((w, j) => w > 0.03 ? (
                  <line key={`${i}-${j}`} x1={140} y1={leftY(i)} x2={460} y2={rightY(j)}
                    stroke="#d4af37" strokeWidth={w * 6} opacity={Math.min(1, w * 3)}
                    style={{ transition: "opacity 0.3s" }} />
                ) : null)
              )}
            </svg>
          </div>
        </div>

        {/* Top Features per Topic */}
        <div className="card" style={{ padding: "16px" }}>
          <div className="card-title" style={{ marginBottom: "16px" }}>Top Attended Features by Topic</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxHeight: "500px", overflowY: "auto" }}>
            {Object.entries(topFeatures).map(([topic, feats]) => (
              <div key={topic} style={{ padding: "10px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)" }}>
                <div style={{ fontSize: "0.8125rem", fontWeight: 600, marginBottom: "6px", color: "var(--accent-gold)" }}>{topic}</div>
                {feats.map((f, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", padding: "2px 0" }}>
                    <span style={{ color: "var(--text-secondary)" }}>{f.feature.replace(/_/g, " ")}</span>
                    <span className="text-mono" style={{ color: "var(--text-tertiary)" }}>{f.weight.toFixed(4)}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
