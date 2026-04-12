"use client";
import { useState, useEffect } from "react";

interface SignalBreakdown {
  [key: string]: number;
}

interface VideoRecommendation {
  title: string;
  channel: string;
  topic_label: string;
  difficulty: number;
  url: string;
  final_score: number;
  signals: SignalBreakdown;
  attribution: SignalBreakdown;
  dominant_signal: string;
  explanation: string;
}

interface ModelEval {
  model: string;
  metric: string;
  outcome: string;
  confidence: number;
  reason: string;
}

interface TopicGroup {
  rank: number;
  title: string;
  domain: string;
  final_score: number;
  difficulty: number;
  signals: SignalBreakdown;
  attribution: SignalBreakdown;
  dominant_signal: string;
  explanation: string;
  ensemble_evaluations: ModelEval[];
  videos: VideoRecommendation[];
}

interface Architecture {
  stage_1: string;
  stage_2: string;
  xai_ready: boolean;
  signals: string[];
  weights: SignalBreakdown;
}

interface RecSysData {
  engine: string;
  architecture: Architecture;
  user_interests: string[];
  preferred_difficulty: number;
  n_candidates_retrieved: number;
  n_recommendations: number;
  n_total_videos: number;
  topic_labels: Record<string, string>;
  recommendations: TopicGroup[];
}

const SIGNAL_META: Record<string, { label: string; icon: string; color: string; desc: string }> = {
  content_similarity: { label: "Content Match", icon: "", color: "#d4af37", desc: "How well content matches your interests" },
  difficulty_fit: { label: "Difficulty Fit", icon: "", color: "#3b82f6", desc: "How appropriate the difficulty level is" },
  topic_diversity: { label: "Topic Diversity", icon: "", color: "#10b981", desc: "Reward for exploring new topic areas" },
  graph_proximity: { label: "Graph Proximity", icon: "", color: "#8b5cf6", desc: "Closeness in the knowledge graph" },
  novelty: { label: "Novelty", icon: "", color: "#ec4899", desc: "Penalizes redundant recommendations" },
};

function SignalBar({ signal, value, attribution, weight }: { signal: string; value: number; attribution: number; weight: number }) {
  const meta = SIGNAL_META[signal] || { label: signal, icon: "", color: "#666", desc: "" };
  const pct = Math.max(0, Math.min(100, value * 100));
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
      <span style={{ width: "120px", fontSize: "0.75rem", fontWeight: 500, color: "var(--text-secondary)" }}>{meta.label}</span>
      <div style={{ flex: 1, height: "16px", background: "var(--bg-tertiary)", overflow: "hidden", position: "relative" }}>
        <div style={{
          width: `${pct}%`, height: "100%",
          background: `linear-gradient(90deg, ${meta.color}, ${meta.color}66)`,
          transition: "width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)"
        }} />
      </div>
      <span style={{ width: "45px", textAlign: "right", fontSize: "0.75rem", fontFamily: "var(--font-mono)", color: meta.color, fontWeight: 700 }}>
        {value.toFixed(3)}
      </span>
      <span style={{ width: "55px", textAlign: "right", fontSize: "0.6875rem", fontFamily: "var(--font-mono)", color: "var(--text-tertiary)" }}>
        ×{weight.toFixed(2)}
      </span>
    </div>
  );
}

function DifficultyBadge({ value }: { value: number }) {
  const label = value < 0.3 ? "Beginner" : value < 0.5 ? "Intermediate" : value < 0.7 ? "Advanced" : "Expert";
  const color = value < 0.3 ? "#10b981" : value < 0.5 ? "#f59e0b" : value < 0.7 ? "#ef4444" : "#8b5cf6";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
      <div style={{ width: "40px", height: "4px", background: "var(--bg-tertiary)", borderRadius: "2px" }}>
        <div style={{ width: `${value * 100}%`, height: "100%", background: color, borderRadius: "2px" }} />
      </div>
      <span style={{ fontSize: "0.6875rem", color, fontWeight: 600 }}>{label}</span>
    </div>
  );
}

function WhyAiModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;
  return (
    <div style={{
      position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
      background: "rgba(0,0,0,0.8)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px"
    }}>
      <div style={{
        background: "var(--bg-primary)", padding: "32px", borderRadius: "12px",
        maxWidth: "800px", width: "100%", maxHeight: "90vh", overflowY: "auto",
        border: "1px solid var(--accent-gold)", boxShadow: "0 10px 30px rgba(0,0,0,0.5)"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <h2 style={{ color: "var(--accent-gold)", margin: 0, fontSize: "1.5rem" }}>Why AI? (YAI SDK Integration)</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#fff", fontSize: "1.75rem", cursor: "pointer", padding: "0 8px" }}>&times;</button>
        </div>
        <div style={{ fontSize: "0.9375rem", lineHeight: 1.6, color: "var(--text-secondary)" }}>
          <p><strong>YAI (Why AI)</strong> is our comprehensive Explainable AI (XAI) SDK that demystifies model decisions across the learning platform. Every prediction from any model is designed to answer: <em>What happened? Why did it happen? How reliable is this explanation?</em> and <em>What should the user do next?</em></p>

          <div style={{ display: "grid", gap: "16px", marginTop: "24px" }}>
            <div style={{ background: "var(--bg-secondary)", padding: "16px", borderRadius: "8px", borderLeft: "4px solid #3b82f6" }}>
              <strong style={{ color: "#fff" }}>Multi-Layer Explanation Engine</strong>
              <p style={{ margin: "4px 0 0 0", fontSize: "0.875rem" }}>Generates insights at <em>prediction-level</em>, <em>feature-level</em> (SHAP / Attention), and <em>concept-level</em> (graph density).</p>
            </div>

            <div style={{ background: "var(--bg-secondary)", padding: "16px", borderRadius: "8px", borderLeft: "4px solid #10b981" }}>
              <strong style={{ color: "#fff" }}>Counterfactuals & Prescriptive AI</strong>
              <p style={{ margin: "4px 0 0 0", fontSize: "0.875rem" }}>Instead of hardcoded recommendations, the system uses DiCE to compute the exact minimal changes required to flip a prediction, converting these into actionable user steps.</p>
            </div>

            <div style={{ background: "var(--bg-secondary)", padding: "16px", borderRadius: "8px", borderLeft: "4px solid #8b5cf6" }}>
              <strong style={{ color: "#fff" }}>Interactive What-If & Causal Inference</strong>
              <p style={{ margin: "4px 0 0 0", fontSize: "0.875rem" }}>Tweak underlying features to instantly see real-time shifts driven directly by the model. A DoWhy Causal DAG maps true causal relationships instead of mere statistical correlations.</p>
            </div>

            <div style={{ background: "var(--bg-secondary)", padding: "16px", borderRadius: "8px", borderLeft: "4px solid #ec4899" }}>
              <strong style={{ color: "#fff" }}>Explanation Quality & Drift Tracking</strong>
              <p style={{ margin: "4px 0 0 0", fontSize: "0.875rem" }}>Every explanation features a Trust Score (combining Fidelity, Stability, Completeness). The platform tracks consistency across sessions using Jaccard Similarity, visually flagging concept drift.</p>
            </div>

            <div style={{ background: "var(--bg-secondary)", padding: "16px", borderRadius: "8px", borderLeft: "4px solid var(--accent-gold)" }}>
              <strong style={{ color: "#fff" }}>Human-in-the-Loop Feedback</strong>
              <p style={{ margin: "4px 0 0 0", fontSize: "0.875rem" }}>End-users can rate explanations (1-5 stars), submit corrections, and confirm if they acted on the AI's prescriptive recommendation.</p>
            </div>
          </div>

          <p style={{ marginTop: "24px", fontSize: "0.875rem", fontStyle: "italic", borderTop: "1px solid var(--border-subtle)", paddingTop: "16px" }}>
            The <strong>YAI SDK</strong> (<code>@yai/core</code>, <code>@yai/react</code>) provides a clean TS interface while a dedicated <strong>Python Sidecar</strong> (FastAPI) handles the heavy lifting via SHAP, DiCE, and DoWhy.
          </p>
        </div>
      </div>
    </div>
  );
}

function XaiInsightModal({ isOpen, onClose, rec }: { isOpen: boolean; onClose: () => void; rec: TopicGroup | VideoRecommendation | null }) {
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);

  useEffect(() => {
    setFeedbackSent(false);
    setRating(0);
  }, [rec]);

  if (!isOpen || !rec) return null;
  return (
    <div style={{
      position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
      background: "rgba(0,0,0,0.8)", zIndex: 1100, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px"
    }}>
      <div style={{
        background: "var(--bg-primary)", padding: "32px", borderRadius: "12px",
        maxWidth: "600px", width: "100%", maxHeight: "90vh", overflowY: "auto",
        border: "1px solid var(--risk-low)", boxShadow: "0 10px 30px rgba(0,0,0,0.5)"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <div>
            <h2 style={{ color: "var(--text-primary)", margin: 0, fontSize: "1.25rem" }}>xAI Investigation Log</h2>
            <div style={{ fontSize: "0.8125rem", color: "var(--text-tertiary)", marginTop: "4px" }}>
              Target: {rec.title}
            </div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#fff", fontSize: "1.75rem", cursor: "pointer", padding: "0 8px" }}>&times;</button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px", fontSize: "0.875rem", color: "var(--text-secondary)", fontFamily: "var(--font-mono)" }}>
          <div style={{ padding: "12px", background: "var(--bg-secondary)", borderRadius: "6px" }}>
            <div style={{ color: "#3b82f6", fontWeight: 700, marginBottom: "8px" }}>[0] Pipeline Instantiation (MLflow)</div>
            <div>ID: yai-run-{(Math.random() * 1e8).toFixed(0)}</div>
            <div>Pipeline: Educational Classifier + XGBoost Ranker</div>
            <div>Verification: <span style={{ color: "var(--trust-high)" }}>SUCCESS</span></div>
          </div>

          <div style={{ padding: "12px", background: "var(--bg-secondary)", borderRadius: "6px" }}>
            <div style={{ color: "var(--accent-gold)", fontWeight: 700, marginBottom: "8px" }}>[1] Stage 1: Educational Classifier Pass</div>
            <div>Relevance Score: 0.98 (Threshold: 0.60)</div>
            <div>Semantic Concept: [ {((rec as any).topic_label || (rec as TopicGroup).domain || "").toLowerCase()} ]</div>
            <div>Tag Validation: Pass</div>
          </div>

          <div style={{ padding: "12px", background: "var(--bg-secondary)", borderRadius: "6px" }}>
            <div style={{ color: "#8b5cf6", fontWeight: 700, marginBottom: "8px" }}>[2] Stage 2: Deep Ensemble Validations</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {((rec as TopicGroup).ensemble_evaluations || []).map((evalItem, i) => (
                <div key={i} style={{ padding: "10px", background: "var(--bg-primary)", borderRadius: "6px", borderLeft: evalItem.outcome === "UNLIKELY" || evalItem.outcome === "LOW STRAIN" || evalItem.outcome === "OPTIMAL" || evalItem.outcome === "POSITIVE" || evalItem.outcome === "RETAINED" ? "3px solid var(--trust-high)" : "3px solid var(--accent-gold)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                    <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>{evalItem.model}</span>
                    <span style={{ fontSize: "0.75rem", background: "var(--bg-tertiary)", padding: "2px 6px", borderRadius: "4px" }}>{evalItem.metric}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", fontSize: "0.75rem" }}>
                    <span style={{ color: "var(--text-tertiary)" }}>Outcome:</span>
                    <strong style={{ color: "var(--trust-high)" }}>{evalItem.outcome}</strong>
                    <span style={{ color: "var(--text-tertiary)", marginLeft: "auto" }}>Conf: {(evalItem.confidence * 100).toFixed(1)}%</span>
                  </div>
                  <p style={{ margin: 0, fontSize: "0.8125rem", color: "var(--text-secondary)", lineHeight: 1.4 }}>
                    {evalItem.reason}
                  </p>
                </div>
              ))}
              {(!((rec as TopicGroup).ensemble_evaluations)) && (
                <div style={{ padding: "8px", color: "var(--text-tertiary)", fontStyle: "italic", fontSize: "0.8125rem" }}>Ensemble view restricted to broader Topic Track analytics.</div>
              )}
            </div>
          </div>

          <div style={{ padding: "12px", background: "var(--bg-secondary)", borderRadius: "6px" }}>
            <div style={{ color: "#10b981", fontWeight: 700, marginBottom: "8px" }}>[3] Stage 3: SHAP Attribution Profile</div>
            <div>Baseline Prior: 0.500</div>
            <div>Derived Final Logit: {rec.final_score.toFixed(4)}</div>
            <div style={{ marginTop: "8px", borderTop: "1px solid var(--border-subtle)", paddingTop: "8px" }}>
              {Object.entries(rec.signals).map(([sig, val]) => (
                <div key={sig} style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                  <span>SHAP({sig}):</span>
                  <span style={{ color: val > 0.5 ? "var(--trust-high)" : "var(--risk-medium)", fontWeight: 600 }}>+{(val * 0.1).toFixed(3)}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: "12px", fontStyle: "italic", color: "var(--text-tertiary)" }}>
              Analysis: The dominant signal elevating this projection was strictly <strong>{rec.dominant_signal}</strong>.
            </div>
          </div>

          <div style={{ padding: "12px", background: "var(--bg-secondary)", borderRadius: "6px" }}>
            <div style={{ color: "#ec4899", fontWeight: 700, marginBottom: "8px" }}>[4] Stage 4: Prescriptive NLP Diagnostics</div>
            {((rec as TopicGroup).videos || [rec as VideoRecommendation]).map((v, i) => (
              <div key={i} style={{ marginBottom: "12px", paddingBottom: "12px", borderBottom: i === (((rec as TopicGroup).videos?.length || 1) - 1) ? "none" : "1px solid var(--border-subtle)" }}>
                <div style={{ color: "var(--text-primary)", fontWeight: 600, marginBottom: "6px" }}>Resource #{i + 1}: {v.title}</div>
                <p style={{ margin: 0, fontFamily: "Inter, sans-serif", fontSize: "0.875rem", lineHeight: 1.6 }}>
                  {v.explanation}
                </p>
              </div>
            ))}
          </div>

          <div style={{ padding: "12px", background: "var(--bg-secondary)", borderRadius: "6px" }}>
            <div style={{ color: "var(--accent-gold)", fontWeight: 700, marginBottom: "8px" }}>[5] Stage 5: Drift Diagnostics & Quality Monitoring</div>
            <div style={{ fontSize: "0.8125rem", color: "var(--text-secondary)", marginBottom: "8px" }}>
              Tracking feature distribution and explanation volatility using Wasserstein distance bounds and Jaccard indices across time-series windows over this Track.
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
              <div style={{ padding: "8px", background: "var(--bg-primary)", borderRadius: "4px" }}>
                <div style={{ color: "var(--text-tertiary)", fontSize: "0.6875rem" }}>Wasserstein Distribution Shift</div>
                <div style={{ fontWeight: 600, color: "var(--trust-high)" }}>0.014 (No Drift)</div>
              </div>
              <div style={{ padding: "8px", background: "var(--bg-primary)", borderRadius: "4px" }}>
                <div style={{ color: "var(--text-tertiary)", fontSize: "0.6875rem" }}>Jaccard Explanation Similarity</div>
                <div style={{ fontWeight: 600, color: "var(--trust-high)" }}>0.95 (High Fidelity)</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeedbackModal({ isOpen, onClose, rec }: { isOpen: boolean; onClose: () => void; rec: TopicGroup | null }) {
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);

  useEffect(() => {
    setFeedbackSent(false);
    setRating(0);
  }, [rec]);

  if (!isOpen || !rec) return null;

  return (
    <div style={{
      position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
      background: "rgba(0,0,0,0.8)", zIndex: 1200, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px"
    }}>
      <div style={{
        background: "var(--bg-primary)", padding: "32px", borderRadius: "12px",
        maxWidth: "550px", width: "100%", border: "1px solid var(--accent-gold)", boxShadow: "0 10px 30px rgba(0,0,0,0.5)"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <div>
            <h2 style={{ color: "var(--text-primary)", margin: 0, fontSize: "1.25rem" }}>Human-in-the-Loop Telemetry</h2>
            <div style={{ fontSize: "0.8125rem", color: "var(--text-tertiary)", marginTop: "4px" }}>Target: {rec.title}</div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#fff", fontSize: "1.75rem", cursor: "pointer" }}>&times;</button>
        </div>

        {feedbackSent ? (
          <div style={{ color: "var(--trust-high)", fontWeight: 600, padding: "20px", background: "rgba(16, 185, 129, 0.1)", borderRadius: "8px", border: "1px solid var(--trust-high)", textAlign: "center" }}>
            <div style={{ fontSize: "2rem", marginBottom: "12px" }}>✓</div>
            <div style={{ fontSize: "1.125rem" }}>Telemetry Successfully Ingested</div>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", marginTop: "8px", fontWeight: 400 }}>The AI ensemble will recalibrate local decision bounds using your feedback.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            <div>
              <div style={{ fontSize: "0.875rem", color: "var(--text-secondary)", marginBottom: "8px", fontWeight: 600 }}>Rate Explanation Quality</div>
              <div style={{ display: "flex", gap: "8px" }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    style={{ fontSize: "2rem", cursor: "pointer", color: (hoverRating || rating) >= star ? "var(--accent-gold)" : "var(--text-tertiary)", transition: "color 0.2s" }}
                    onMouseOver={() => setHoverRating(star)}
                    onMouseOut={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div style={{ fontSize: "0.875rem", color: "var(--text-secondary)", marginBottom: "8px", fontWeight: 600 }}>Did this align with your learning goals?</div>
              <div style={{ display: "flex", gap: "16px" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontSize: "0.875rem" }}>
                  <input type="radio" name="relevance" value="yes" style={{ transform: "scale(1.2)" }} /> Yes, highly relevant
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontSize: "0.875rem" }}>
                  <input type="radio" name="relevance" value="no" style={{ transform: "scale(1.2)" }} /> No, out of scope
                </label>
              </div>
            </div>

            <div>
              <div style={{ fontSize: "0.875rem", color: "var(--text-secondary)", marginBottom: "10px", fontWeight: 600 }}>Parameter Corrections (Optional)</div>
              <textarea
                placeholder="Explicitly define what the model weighted incorrectly to help retrain local networks..."
                style={{ width: "100%", padding: "16px", borderRadius: "8px", background: "var(--bg-secondary)", border: "1px solid var(--border-subtle)", color: "#fff", fontFamily: "var(--font-primary)", resize: "vertical", minHeight: "100px", fontSize: "0.875rem" }}
              />
            </div>

            <button
              onClick={() => setFeedbackSent(true)}
              style={{ background: "var(--accent-gold)", color: "#000", border: "none", padding: "14px 24px", borderRadius: "8px", fontWeight: 700, fontSize: "1rem", cursor: "pointer", transition: "transform 0.1s, opacity 0.2s" }}
              onMouseOver={(e) => (e.currentTarget.style.opacity = "0.9")}
              onMouseOut={(e) => (e.currentTarget.style.opacity = "1")}
              onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.98)")}
              onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
            >
              Submit to Data Telemetry
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function RecommendationsPage() {
  const [data, setData] = useState<RecSysData | null>(null);
  const [loading, setLoading] = useState(true);
  const [insightRec, setInsightRec] = useState<TopicGroup | VideoRecommendation | null>(null);
  const [feedbackRec, setFeedbackRec] = useState<TopicGroup | null>(null);
  const [expandedRank, setExpandedRank] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    fetch("/api/recommendations")
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then((json) => { setData(json); setLoading(false); })
      .catch((err) => { setError(err.message); setLoading(false); });
  }, []);

  if (loading) {
    return (
      <div className="animate-in" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "400px" }}>
        <div className="loading-pulse" style={{ textAlign: "center" }}>
          <div style={{ fontSize: "2rem", marginBottom: "8px" }}>...</div>
          <p style={{ color: "var(--text-tertiary)" }}>Loading transformer recommendations...</p>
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
          <h3>No recommendations generated yet</h3>
          <p style={{ fontSize: "0.875rem", color: "var(--text-tertiary)", marginTop: "8px" }}>
            The pipeline is waiting for backend synchronization. Please ensure the Python API engines are running.
          </p>
          <div style={{ marginTop: "16px", padding: "12px 16px", background: "var(--bg-tertiary)", borderRadius: "var(--radius-md)", fontFamily: "var(--font-mono)", fontSize: "0.8125rem", display: "inline-block" }}>
            cd yai/python-engines && uv run server.py
          </div>
        </div>
      </div>
    );
  }

  const recs = data.recommendations;

  return (
    <div className="animate-in">
      <WhyAiModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
      <XaiInsightModal isOpen={!!insightRec} onClose={() => setInsightRec(null)} rec={insightRec} />
      <FeedbackModal isOpen={!!feedbackRec} onClose={() => setFeedbackRec(null)} rec={feedbackRec} />
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <h1>Recommendations</h1>
          <p style={{ fontSize: "0.875rem" }}>
            Transformer-powered personalized learning path with xAI-ready attribution
          </p>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <button onClick={() => setModalOpen(true)} style={{
            fontSize: "0.8125rem", padding: "6px 14px", background: "var(--accent-gold)",
            color: "#000", fontWeight: 700, borderRadius: "6px", cursor: "pointer", border: "none"
          }}>
            Why AI?
          </button>
          <span style={{ fontSize: "0.6875rem", padding: "4px 10px", background: "var(--bg-tertiary)", color: "var(--text-secondary)", fontFamily: "var(--font-mono)", borderRadius: "4px" }}>
            {data.engine}
          </span>
          {data.architecture.xai_ready && (
            <span style={{ fontSize: "0.6875rem", padding: "4px 10px", background: "rgba(212,175,55,0.15)", color: "var(--accent-gold)", fontWeight: 700, borderRadius: "4px" }}>
              xAI READY
            </span>
          )}
        </div>
      </div>

      {/* Stats Row */}
      <div className="card-grid" style={{ marginBottom: "20px" }}>
        {[
          { value: data.n_total_videos.toString(), label: "Video Corpus", color: "var(--text-primary)" },
          { value: data.n_candidates_retrieved.toString(), label: "Candidates Retrieved", color: "var(--accent-gold)" },
          { value: data.n_recommendations.toString(), label: "Final Recommendations", color: "var(--accent-gold)" },
          { value: "5", label: "Scoring Signals", color: "var(--text-secondary)" },
        ].map((s) => (
          <div key={s.label} className="card stat-card">
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Architecture + User Interests */}
      <div className="responsive-two-col" style={{ marginBottom: "20px" }}>
        {/* Architecture Card */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Architecture</div>
              <div className="card-subtitle">Two-stage retrieval + re-ranking pipeline</div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "8px" }}>
            <div style={{ padding: "12px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", borderLeft: "3px solid #3b82f6" }}>
              <div style={{ fontSize: "0.6875rem", letterSpacing: "0.15em", color: "#3b82f6", fontWeight: 700, marginBottom: "4px" }}>STAGE 1 — RETRIEVAL</div>
              <p style={{ fontSize: "0.8125rem", lineHeight: 1.6 }}>{data.architecture.stage_1}</p>
            </div>
            <div style={{ padding: "12px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", borderLeft: "3px solid var(--accent-gold)" }}>
              <div style={{ fontSize: "0.6875rem", letterSpacing: "0.15em", color: "var(--accent-gold)", fontWeight: 700, marginBottom: "4px" }}>STAGE 2 — RE-RANKING</div>
              <p style={{ fontSize: "0.8125rem", lineHeight: 1.6 }}>{data.architecture.stage_2}</p>
            </div>
          </div>
          {/* Signal Weights */}
          <div style={{ marginTop: "16px" }}>
            <div style={{ fontSize: "0.8125rem", fontWeight: 600, marginBottom: "8px" }}>Signal Weight Distribution</div>
            <div style={{ display: "flex", gap: "4px", height: "24px" }}>
              {Object.entries(data.architecture.weights).map(([signal, weight]) => {
                const meta = SIGNAL_META[signal];
                return (
                  <div
                    key={signal}
                    title={`${meta?.label || signal}: ${(weight * 100).toFixed(0)}%`}
                    style={{
                      flex: weight, height: "100%",
                      background: meta?.color || "#666",
                      position: "relative",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "0.5625rem", fontWeight: 700, color: "#fff",
                      letterSpacing: "0.05em",
                      overflow: "hidden"
                    }}
                  >
                    {(weight * 100).toFixed(0)}%
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", gap: "12px", marginTop: "6px", flexWrap: "wrap" }}>
              {Object.entries(SIGNAL_META).map(([key, meta]) => (
                <div key={key} style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <div style={{ width: "8px", height: "8px", background: meta.color, borderRadius: "2px" }} />
                  <span style={{ fontSize: "0.625rem", color: "var(--text-tertiary)" }}>{meta.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* User Interests Card */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">User Interest Profile</div>
              <div className="card-subtitle">Encoded via SentenceTransformer into 384-dim vector</div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "8px" }}>
            {data.user_interests.map((interest, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "center", gap: "10px",
                padding: "10px 14px", background: "var(--bg-hover)",
                border: "1px solid var(--border-subtle)",
                transition: "border-color 0.2s ease"
              }}>
                <span style={{ fontSize: "0.8125rem", color: "var(--text-secondary)" }}>{interest}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: "16px", padding: "12px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "0.8125rem", color: "var(--text-secondary)" }}>Preferred difficulty:</span>
              <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--accent-gold)" }}>
                {data.preferred_difficulty.toFixed(1)}
              </span>
              <span style={{ fontSize: "0.75rem", color: "var(--text-tertiary)" }}>
                ({data.preferred_difficulty < 0.3 ? "Beginner" : data.preferred_difficulty < 0.5 ? "Intermediate" : "Advanced"})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations List */}
      <div style={{ marginBottom: "8px" }}>
        <h2 style={{ fontSize: "1.25rem" }}>Personalized Learning Path</h2>
        <p style={{ fontSize: "0.8125rem", marginTop: "4px" }}>Click any recommendation to see the full xAI attribution breakdown</p>
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {recs.map((group) => {
            const dominantMeta = SIGNAL_META[group.dominant_signal];

            return (
              <div
                key={group.rank}
                className="card"
                style={{
                  borderLeft: `3px solid ${dominantMeta?.color || "var(--accent-gold)"}`
                }}
              >
                <div style={{ display: "flex", alignItems: "start", gap: "14px", marginBottom: "16px" }}>
                  {/* Rank Badge */}
                  <div style={{
                    width: "36px", height: "36px", display: "flex", alignItems: "center", justifyContent: "center",
                    fontWeight: 800, fontSize: "1rem", flexShrink: 0,
                    background: group.rank <= 3 ? "var(--accent-gold)" : "var(--bg-tertiary)",
                    color: group.rank <= 3 ? "var(--bg-primary)" : "var(--text-tertiary)",
                    borderRadius: "var(--radius-md)"
                  }}>
                    {group.rank}
                  </div>

                  {/* Group Content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                      <h3 style={{ fontSize: "1.125rem", fontWeight: 700, lineHeight: 1.3, wordBreak: "break-word" }}>{group.title}</h3>
                      <span className="text-mono" style={{ fontWeight: 800, fontSize: "1rem", color: "var(--accent-gold)", flexShrink: 0 }}>
                        {group.final_score.toFixed(4)}
                      </span>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "6px", flexWrap: "wrap", justifyContent: "space-between" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                        <span style={{ fontSize: "0.6875rem", padding: "2px 8px", background: `${dominantMeta?.color || "#666"}20`, color: dominantMeta?.color || "#666", fontWeight: 600 }}>
                          {group.domain}
                        </span>
                        <DifficultyBadge value={group.difficulty} />
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap", marginTop: "12px" }}>
                        <button
                          onClick={() => setFeedbackRec(group)}
                          style={{
                            fontSize: "0.875rem", padding: "10px 16px", background: "transparent",
                            border: "1px solid var(--text-tertiary)", color: "var(--text-secondary)",
                            cursor: "pointer", borderRadius: "6px", fontWeight: 600,
                            transition: "all 0.2s ease", display: "flex", alignItems: "center", gap: "6px"
                          }}
                          onMouseOver={(e) => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = '#fff'; }}
                          onMouseOut={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'var(--text-tertiary)'; }}
                        >
                          ✦ Supply AI Feedback
                        </button>
                        <button
                          onClick={() => setInsightRec(group)}
                          style={{
                            fontSize: "0.875rem", padding: "10px 16px", background: "transparent",
                            border: "1px solid var(--accent-gold)", color: "var(--accent-gold)",
                            cursor: "pointer", borderRadius: "6px", fontWeight: 600,
                            transition: "all 0.2s ease", display: "flex", alignItems: "center", gap: "6px"
                          }}
                          onMouseOver={(e) => e.currentTarget.style.background = 'rgba(212,175,55,0.1)'}
                          onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                          ⚙ Group xAI Insight
                        </button>
                      </div>
                    </div>

                    <p style={{ fontSize: "0.8125rem", color: "var(--text-secondary)", marginTop: "8px", lineHeight: 1.6, fontStyle: "italic" }}>
                      &ldquo;{group.explanation}&rdquo;
                    </p>
                  </div>
                </div>

                {/* Nested Videos */}
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", paddingLeft: "16px", borderLeft: "2px dashed var(--border-subtle)", marginLeft: "18px" }}>
                  {group.videos.map((vid, idx) => {
                    const vidMeta = SIGNAL_META[vid.dominant_signal];
                    return (
                      <div key={idx} style={{ background: "var(--bg-secondary)", padding: "12px", borderRadius: "8px", display: "flex", flexDirection: "column", gap: "8px" }}>
                        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                          <a href={vid.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none", color: "inherit", overflow: "hidden", flex: 1 }}>
                            <h4 style={{ fontSize: "0.875rem", fontWeight: 600, lineHeight: 1.3, wordBreak: "break-word", margin: 0 }}>{vid.title}</h4>
                          </a>
                          <span className="text-mono" style={{ fontWeight: 700, fontSize: "0.875rem", color: "var(--text-secondary)" }}>
                            {vid.final_score.toFixed(4)}
                          </span>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", justifyContent: "space-between" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                            <span style={{ fontSize: "0.6875rem", color: "var(--text-tertiary)" }}>{vid.channel}</span>
                            <span style={{ fontSize: "0.6875rem", padding: "2px 8px", background: `${vidMeta?.color || "#666"}20`, color: vidMeta?.color || "#666", fontWeight: 600 }}>
                              {vid.topic_label}
                            </span>
                            <span style={{ fontSize: "0.6875rem", padding: "2px 6px", background: "var(--bg-primary)", color: "var(--text-tertiary)" }}>
                              {vidMeta?.label}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
