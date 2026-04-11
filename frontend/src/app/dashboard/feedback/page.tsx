"use client";
import { useState, useEffect } from "react";
import { yaiApi } from "@/lib/yai-api";
import type { FeedbackRecord } from "@/lib/yai-api";

export default function FeedbackPage() {
  const [feedback, setFeedback] = useState<FeedbackRecord[]>([]);
  const [stats, setStats] = useState<{ total: number; avgRating: number; actedRate: number }>({ total: 0, avgRating: 0, actedRate: 0 });
  const [loading, setLoading] = useState(true);

  // Submit form state
  const [rating, setRating] = useState(0);
  const [correction, setCorrection] = useState("");
  const [acted, setActed] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    loadFeedback();
  }, []);

  const loadFeedback = () => {
    yaiApi.feedback.list()
      .then((data) => { setFeedback(data.feedback); setStats(data.stats); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  const handleSubmit = async () => {
    if (rating === 0) return;
    try {
      await yaiApi.feedback.submit({
        explanationId: `exp_${Date.now().toString(36)}`,
        rating,
        correctionText: correction || undefined,
        actedOnRecommendation: acted,
      });
      setSubmitted(true);
      setRating(0);
      setCorrection("");
      setActed(false);
      setTimeout(() => setSubmitted(false), 2000);
      loadFeedback();
    } catch (e) {
      console.error("Failed to submit feedback", e);
    }
  };

  return (
    <div className="animate-in">
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
        <div>
          <h1>Feedback</h1>
          <p style={{ fontSize: "0.875rem" }}>Human-in-the-loop explanation feedback & rating system</p>
        </div>
        <span style={{ fontSize: "0.6875rem", padding: "4px 10px", background: "rgba(212,175,55,0.15)", color: "var(--accent-gold)", fontWeight: 700 }}>
          YAI SDK LIVE
        </span>
      </div>

      {/* Stats */}
      <div className="card-grid" style={{ marginBottom: "20px" }}>
        {[
          { value: stats.total.toString(), label: "Total Feedback" },
          { value: stats.avgRating > 0 ? stats.avgRating.toFixed(1) : "—", label: "Avg Rating", color: "var(--accent-gold)" },
          { value: stats.actedRate > 0 ? `${(stats.actedRate * 100).toFixed(0)}%` : "—", label: "Acted on Recommendations" },
        ].map((s) => (
          <div key={s.label} className="card stat-card">
            <div className="stat-value" style={{ color: s.color || "var(--text-primary)" }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
        {/* Submit Form */}
        <div className="card">
          <div className="card-title" style={{ marginBottom: "16px" }}>Rate an Explanation</div>

          {submitted ? (
            <div style={{ textAlign: "center", padding: "24px", color: "var(--accent-gold)", fontSize: "1.25rem" }}>
              ✓ Thank you for your feedback!
            </div>
          ) : (
            <>
              <div style={{ marginBottom: "16px" }}>
                <div style={{ fontSize: "0.8125rem", color: "var(--text-secondary)", marginBottom: "8px" }}>How accurate was the explanation?</div>
                <div style={{ display: "flex", gap: "4px" }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star} onClick={() => setRating(star)} style={{
                      background: "transparent", border: "none", fontSize: "2rem", cursor: "pointer",
                      color: star <= rating ? "#d4af37" : "#525252", transition: "color 0.15s",
                    }}>★</button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: "16px" }}>
                <div style={{ fontSize: "0.8125rem", color: "var(--text-secondary)", marginBottom: "8px" }}>Correction or improvement (optional)</div>
                <textarea
                  placeholder="What was incorrect or could be improved?"
                  value={correction} onChange={(e) => setCorrection(e.target.value)}
                  style={{
                    width: "100%", padding: "12px", background: "var(--bg-secondary)", border: "1px solid var(--border-default)",
                    borderRadius: "var(--radius-md)", color: "#fff", fontSize: "0.8125rem", resize: "vertical",
                    minHeight: "80px", fontFamily: "inherit",
                  }}
                />
              </div>

              <label style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px", fontSize: "0.8125rem", color: "var(--text-secondary)", cursor: "pointer" }}>
                <input type="checkbox" checked={acted} onChange={(e) => setActed(e.target.checked)}
                  style={{ accentColor: "#d4af37", width: "16px", height: "16px" }} />
                I acted on the recommendation
              </label>

              <button onClick={handleSubmit} disabled={rating === 0} style={{
                padding: "10px 24px", background: rating > 0 ? "#d4af37" : "#262626",
                color: rating > 0 ? "#000" : "#525252", border: "none", borderRadius: "var(--radius-md)",
                fontWeight: 700, cursor: rating > 0 ? "pointer" : "not-allowed", fontSize: "0.875rem",
                letterSpacing: "0.05em",
              }}>
                SUBMIT FEEDBACK
              </button>
            </>
          )}
        </div>

        {/* History */}
        <div className="card">
          <div className="card-title" style={{ marginBottom: "16px" }}>Feedback History</div>
          {feedback.length === 0 ? (
            <div style={{ textAlign: "center", padding: "24px", color: "var(--text-tertiary)" }}>
              No feedback submitted yet. Rate an explanation to get started.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "400px", overflowY: "auto" }}>
              {feedback.slice().reverse().map((fb) => (
                <div key={fb.feedbackId} style={{ padding: "12px", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                    <div style={{ color: "#d4af37", fontSize: "1rem" }}>
                      {"★".repeat(fb.rating)}{"☆".repeat(5 - fb.rating)}
                    </div>
                    <span style={{ fontSize: "0.6875rem", color: "var(--text-tertiary)" }}>
                      {new Date(fb.submittedAt).toLocaleString()}
                    </span>
                  </div>
                  {fb.correctionText && (
                    <p style={{ fontSize: "0.8125rem", color: "var(--text-secondary)", marginTop: "4px" }}>"{fb.correctionText}"</p>
                  )}
                  {fb.actedOnRecommendation && (
                    <span style={{ fontSize: "0.6875rem", color: "var(--accent-gold)", marginTop: "4px", display: "inline-block" }}>✓ Acted on recommendation</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
