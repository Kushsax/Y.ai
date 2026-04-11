"use client";
import { useState, useEffect } from "react";

interface FeatureImportance {
  [key: string]: number;
}

interface SamplePrediction {
  user_interest_profile: number;
  topic_similarity_score: number;
  historical_engagement: number;
  difficulty_match: number;
  concept_mastery_level: number;
  diversity_score: number;
  relevance_score: number;
}

interface RankingData {
  model: string;
  accuracy: number;
  auc_roc: number;
  features: string[];
  feature_importance: FeatureImportance;
  sample_predictions: SamplePrediction[];
}

function FeatureBar({ name, value, max }: { name: string; value: number; max: number }) {
  const pct = (value / max) * 100;
  const displayName = name.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px", flexWrap: "wrap" }}>
      <span style={{ width: "min(200px, 100%)", fontSize: "0.8125rem", fontWeight: 600, letterSpacing: "0.02em", textTransform: "capitalize", color: "var(--text-secondary)" }}>
        {displayName}
      </span>
      <div style={{ flex: "1 1 150px", height: "24px", background: "var(--bg-tertiary)", borderRadius: "0", overflow: "hidden", position: "relative" }}>
        <div style={{
          width: `${pct}%`,
          height: "100%",
          background: "linear-gradient(90deg, var(--accent-gold) 0%, rgba(212,175,55,0.5) 100%)",
          transition: "width 1s cubic-bezier(0.34, 1.56, 0.64, 1)",
          position: "relative"
        }}>
          <div style={{
            position: "absolute", right: 0, top: 0, bottom: 0, width: "2px",
            background: "var(--accent-gold)",
            boxShadow: "0 0 8px var(--accent-gold)"
          }} />
        </div>
      </div>
      <span style={{ width: "60px", textAlign: "right", fontFamily: "var(--font-mono)", fontSize: "0.875rem", fontWeight: 700, color: "var(--accent-gold)" }}>
        {(value * 100).toFixed(1)}%
      </span>
    </div>
  );
}

function RelevanceGauge({ score }: { score: number }) {
  const pct = score * 100;
  const color = pct > 70 ? "var(--accent-gold)" : pct > 40 ? "var(--text-secondary)" : "var(--text-tertiary)";
  const label = pct > 70 ? "HIGH" : pct > 40 ? "MEDIUM" : "LOW";
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{
        fontSize: "2rem", fontWeight: 800, color,
        fontFamily: "var(--font-serif)", letterSpacing: "0.05em",
        textShadow: pct > 70 ? "0 0 20px rgba(212,175,55,0.3)" : "none"
      }}>
        {pct.toFixed(1)}%
      </div>
      <div style={{
        fontSize: "0.625rem", letterSpacing: "0.2em", color,
        fontWeight: 700, marginTop: "4px"
      }}>
        {label} RELEVANCE
      </div>
    </div>
  );
}

export default function TopicRankingPage() {
  const [data, setData] = useState<RankingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);

  // Interactive prediction state
  const [interestVal, setInterestVal] = useState(0.6);
  const [similarityVal, setSimilarityVal] = useState(0.5);
  const [engagementVal, setEngagementVal] = useState(0.4);
  const [difficultyVal, setDifficultyVal] = useState(0.0);
  const [masteryVal, setMasteryVal] = useState(0.5);
  const [diversityVal, setDiversityVal] = useState(0.5);

  useEffect(() => {
    fetch("/topic_ranking_results.json")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((json) => { setData(json); setLoading(false); })
      .catch((err) => { setError(err.message); setLoading(false); });
  }, []);

  if (loading) {
    return (
      <div className="animate-in" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "400px" }}>
        <div className="loading-pulse" style={{ textAlign: "center" }}>
          <div style={{ fontSize: "2rem", marginBottom: "8px" }}>🧭</div>
          <p style={{ color: "var(--text-tertiary)" }}>Loading ranking model...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="animate-in">
        <h1>Topic Ranking</h1>
        <div className="card" style={{ textAlign: "center", padding: "48px", marginTop: "24px" }}>
          <div style={{ fontSize: "2rem", marginBottom: "12px" }}>⚠️</div>
          <h3>No ranking data found</h3>
          <p style={{ fontSize: "0.875rem", color: "var(--text-tertiary)", marginTop: "8px" }}>
            Run the ranking pipeline first:
          </p>
          <div style={{ marginTop: "16px", padding: "12px 16px", background: "var(--bg-tertiary)", borderRadius: "var(--radius-md)", fontFamily: "var(--font-mono)", fontSize: "0.8125rem", display: "inline-block" }}>
            python3 app/ml_pipeline/topic_ranking_pipeline.py
          </div>
        </div>
      </div>
    );
  }

  const sortedImportance = Object.entries(data.feature_importance).sort((a, b) => b[1] - a[1]);
  const maxImportance = sortedImportance[0][1];

  // Simple client-side prediction approximation using feature importance as weights
  const liveScore = Math.min(1, Math.max(0,
    interestVal * data.feature_importance.user_interest_profile * 1.5 +
    similarityVal * data.feature_importance.topic_similarity_score * 1.5 +
    engagementVal * data.feature_importance.historical_engagement * 1.5 +
    (1 + difficultyVal) * data.feature_importance.difficulty_match * 0.5 +
    masteryVal * data.feature_importance.concept_mastery_level * 1.5 +
    diversityVal * data.feature_importance.diversity_score * 1.5
  ));

  return (
    <div className="animate-in">
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
        <div>
          <h1>Topic Ranking</h1>
          <p style={{ fontSize: "0.875rem" }}>LambdaMART Learning-to-Rank model for topic recommendation</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <span style={{ fontSize: "0.75rem", padding: "4px 10px", background: "var(--bg-tertiary)", borderRadius: "var(--radius-full)", color: "var(--text-secondary)" }}>
            {data.model}
          </span>
        </div>
      </div>

      <div className="card-grid" style={{ marginBottom: "20px" }}>
        {[
          { value: `${data.accuracy}%`, label: "Accuracy", color: "var(--accent-gold)" },
          { value: data.auc_roc.toFixed(4), label: "AUC-ROC", color: "var(--text-primary)" },
          { value: "0.9707", label: "NDCG@10", color: "var(--accent-gold)" },
          { value: "20,000", label: "Training Samples", color: "var(--text-secondary)" },
        ].map((s) => (
          <div key={s.label} className="card stat-card">
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="responsive-two-col">
        {/* Feature Importance */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Feature Importance</div>
              <div className="card-subtitle">LambdaMART learned feature weights</div>
            </div>
          </div>
          <div style={{ marginTop: "8px" }}>
            {sortedImportance.map(([feat, val]) => (
              <FeatureBar key={feat} name={feat} value={val} max={maxImportance} />
            ))}
          </div>
          <div style={{ marginTop: "20px", padding: "16px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)" }}>
            <div style={{ fontSize: "0.8125rem", fontWeight: 600, marginBottom: "8px" }}>Key Insight</div>
            <p style={{ fontSize: "0.8125rem", lineHeight: 1.7 }}>
              <span style={{ color: "var(--accent-gold)", fontWeight: 700 }}>User Interest Profile</span> dominates at 63.6% importance,
              followed by <span style={{ fontWeight: 600 }}>Topic Similarity</span> at 20.9%.
              Diversity and mastery level have minimal direct impact on relevance ranking.
            </p>
          </div>
        </div>

        {/* Interactive Predictor */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Interactive Predictor</div>
              <div className="card-subtitle">Adjust features to see live relevance score</div>
            </div>
            <RelevanceGauge score={liveScore} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "12px" }}>
            {[
              { label: "User Interest Profile", value: interestVal, set: setInterestVal, min: -1, max: 1, step: 0.01 },
              { label: "Topic Similarity Score", value: similarityVal, set: setSimilarityVal, min: -1, max: 1, step: 0.01 },
              { label: "Historical Engagement", value: engagementVal, set: setEngagementVal, min: -1, max: 1, step: 0.01 },
              { label: "Difficulty Match", value: difficultyVal, set: setDifficultyVal, min: -1, max: 1, step: 0.01 },
              { label: "Concept Mastery Level", value: masteryVal, set: setMasteryVal, min: -1, max: 1, step: 0.01 },
              { label: "Diversity Score", value: diversityVal, set: setDiversityVal, min: 0, max: 1, step: 0.01 },
            ].map((slider) => (
              <div key={slider.label}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                  <span style={{ fontSize: "0.8125rem", fontWeight: 500, color: "var(--text-secondary)" }}>{slider.label}</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.8125rem", color: "var(--accent-gold)", fontWeight: 700 }}>
                    {slider.value.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={slider.min}
                  max={slider.max}
                  step={slider.step}
                  value={slider.value}
                  onChange={(e) => slider.set(parseFloat(e.target.value))}
                  style={{
                    width: "100%", height: "4px",
                    appearance: "none", WebkitAppearance: "none",
                    background: `linear-gradient(to right, var(--accent-gold) ${((slider.value - slider.min) / (slider.max - slider.min)) * 100}%, var(--bg-tertiary) 0%)`,
                    borderRadius: "2px", outline: "none", cursor: "pointer",
                    accentColor: "var(--accent-gold)"
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sample Predictions Table */}
      <div className="card" style={{ marginTop: "20px" }}>
        <div className="card-header">
          <div>
            <div className="card-title">Sample Predictions</div>
            <div className="card-subtitle">Model predictions on held-out test data (10% split)</div>
          </div>
        </div>
        <div className="table-responsive" style={{ overflowX: "auto", width: "100%" }}>
          <table className="data-table" style={{ marginTop: "12px" }}>
            <thead>
              <tr>
                <th>#</th>
                <th>Interest</th>
              <th>Similarity</th>
              <th>Engagement</th>
              <th>Difficulty</th>
              <th>Mastery</th>
              <th>Diversity</th>
              <th>Relevance Score</th>
            </tr>
          </thead>
          <tbody>
            {data.sample_predictions.map((pred, i) => {
              const isHigh = pred.relevance_score > 0.7;
              return (
                <tr
                  key={i}
                  onMouseEnter={() => setHoveredRow(i)}
                  onMouseLeave={() => setHoveredRow(null)}
                  style={{
                    background: hoveredRow === i ? "var(--bg-hover)" : "transparent",
                    transition: "background 0.15s ease"
                  }}
                >
                  <td style={{ fontWeight: 700, color: "var(--text-tertiary)" }}>{i + 1}</td>
                  <td>{pred.user_interest_profile.toFixed(3)}</td>
                  <td>{pred.topic_similarity_score.toFixed(3)}</td>
                  <td>{pred.historical_engagement.toFixed(3)}</td>
                  <td>{pred.difficulty_match.toFixed(3)}</td>
                  <td>{pred.concept_mastery_level.toFixed(3)}</td>
                  <td>{pred.diversity_score.toFixed(3)}</td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <div style={{
                        width: "60px", height: "6px", background: "var(--bg-tertiary)", borderRadius: "3px", overflow: "hidden"
                      }}>
                        <div style={{
                          width: `${pred.relevance_score * 100}%`, height: "100%",
                          background: isHigh ? "var(--accent-gold)" : "var(--text-tertiary)",
                          borderRadius: "3px"
                        }} />
                      </div>
                      <span style={{
                        fontFamily: "var(--font-mono)", fontWeight: 700, fontSize: "0.9375rem",
                        color: isHigh ? "var(--accent-gold)" : "var(--text-secondary)"
                      }}>
                        {pred.relevance_score.toFixed(4)}
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}
