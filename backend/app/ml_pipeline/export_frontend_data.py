"""
Export all trained model metadata + adaptive engine results to frontend-consumable JSON.
"""
import json
import os
import numpy as np
import pandas as pd

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
FRONTEND_PUBLIC = os.path.join(PROJECT_ROOT, "frontend", "public")
ML_DATA = os.path.join(os.path.dirname(__file__), "data")
ADAPTIVE_ARTIFACTS = os.path.join(PROJECT_ROOT, "backend", "app", "adaptive_engine", "artifacts")

os.makedirs(FRONTEND_PUBLIC, exist_ok=True)

# ──────────────────────────────────────────────
# 1. All ML Models Overview
# ──────────────────────────────────────────────
models_overview = {
    "models": [
        {
            "id": "dropout_risk",
            "name": "Short-Term Dropout Risk",
            "type": "Classification",
            "algorithm": "Gradient Boosting Classifier",
            "dataset": "Synthetic Learning Behavior (10,000 rows)",
            "split": "90/10",
            "metrics": {
                "accuracy": 99.40,
                "auc_roc": 0.9999
            },
            "features": [
                "days_since_last_session", "active_days_last_7", "active_days_last_14",
                "avg_sessions_per_week", "watch_time_last_7_days", "watch_time_trend_7d",
                "video_completion_rate_last_10", "skip_rate", "rewatch_ratio",
                "quiz_accuracy_last_5", "performance_trend_7d",
                "avg_daily_study_time", "max_session_duration",
                "late_night_activity_ratio", "consecutive_high_intensity_days",
                "accuracy_drop_rate", "increase_in_retries",
                "session_length_trend", "inactivity_after_long_sessions"
            ],
            "target": "target_dropout (binary)",
            "artifact": "synthetic_dropout_model.pkl",
            "icon": "🚨",
            "color": "#ef4444"
        },
        {
            "id": "burnout_detection",
            "name": "Burnout Detection",
            "type": "Classification",
            "algorithm": "Gradient Boosting Classifier",
            "dataset": "Synthetic Learning Behavior (10,000 rows)",
            "split": "90/10",
            "metrics": {
                "accuracy": 99.10,
                "auc_roc": 0.9993
            },
            "features": [
                "avg_daily_study_time", "max_session_duration",
                "late_night_activity_ratio", "consecutive_high_intensity_days",
                "accuracy_drop_rate", "increase_in_retries",
                "session_length_trend", "inactivity_after_long_sessions"
            ],
            "target": "target_burnout (binary)",
            "artifact": "synthetic_burnout_model.pkl",
            "icon": "🔥",
            "color": "#f59e0b"
        },
        {
            "id": "kaggle_dropout",
            "name": "OULAD Dropout Risk",
            "type": "Classification",
            "algorithm": "Gradient Boosting Classifier",
            "dataset": "Kaggle OULAD (32,593 rows)",
            "split": "90/10",
            "metrics": {
                "accuracy": 69.75,
                "auc_roc": 0.6579
            },
            "features": [
                "gender", "region", "highest_education", "imd_band",
                "age_band", "disability", "num_of_prev_attempts", "studied_credits"
            ],
            "feature_importance": {
                "studied_credits": 0.6040,
                "highest_education": 0.1118,
                "imd_band": 0.1090,
                "region": 0.0664,
                "disability": 0.0370,
                "num_of_prev_attempts": 0.0343,
                "age_band": 0.0192,
                "gender": 0.0183
            },
            "target": "final_result == Withdrawn",
            "artifact": "kaggle_dropout_model.pkl",
            "icon": "🎓",
            "color": "#8b5cf6"
        },
        {
            "id": "kaggle_burnout",
            "name": "OULAD Burnout Detection",
            "type": "Classification",
            "algorithm": "Gradient Boosting Classifier",
            "dataset": "Kaggle OULAD (32,593 rows)",
            "split": "90/10",
            "metrics": {
                "accuracy": 89.82,
                "auc_roc": 0.9530
            },
            "features": [
                "gender", "region", "highest_education", "imd_band",
                "age_band", "disability", "num_of_prev_attempts", "studied_credits"
            ],
            "feature_importance": {
                "studied_credits": 0.9487,
                "highest_education": 0.0201,
                "imd_band": 0.0178,
                "region": 0.0046,
                "disability": 0.0040,
                "num_of_prev_attempts": 0.0035,
                "age_band": 0.0009,
                "gender": 0.0003
            },
            "target": "High workload + Fail/Withdrawn",
            "artifact": "kaggle_burnout_model.pkl",
            "icon": "⚡",
            "color": "#06b6d4"
        },
        {
            "id": "momentum_score",
            "name": "Momentum Score",
            "type": "Regression",
            "algorithm": "Gradient Boosting Regressor",
            "dataset": "Synthetic Momentum (2,000 rows)",
            "split": "80/20",
            "metrics": {
                "rmse": 5.7936,
                "label": "RMSE"
            },
            "features": [
                "study_streak_days", "weekly_study_hours", "growth_in_watch_time",
                "topic_progression_rate", "concept_mastery_growth", "completion_rate",
                "rewatch_ratio", "recommendation_click_rate"
            ],
            "target": "momentum_score (continuous)",
            "artifact": "momentum_model.pkl",
            "icon": "🚀",
            "color": "#10b981"
        },
        {
            "id": "knowledge_mastery",
            "name": "Knowledge Mastery",
            "type": "Classification (Probability)",
            "algorithm": "Gradient Boosting Classifier",
            "dataset": "Synthetic Mastery (2,000 rows)",
            "split": "80/20",
            "metrics": {
                "brier_score": 0.0384,
                "label": "Brier Score"
            },
            "features": [
                "topic_quiz_accuracy", "attempts_per_topic", "time_spent_per_topic",
                "error_rate", "concept_revisit_count", "difficulty_level_of_content",
                "improvement_trend"
            ],
            "target": "mastery_probability [0,1]",
            "artifact": "mastery_model.pkl",
            "icon": "🧠",
            "color": "#3b82f6"
        },
        {
            "id": "topic_ranking",
            "name": "Topic Recommendation Ranking",
            "type": "Learning-to-Rank",
            "algorithm": "LambdaMART (GradientBoosting)",
            "dataset": "Topic Recommendation (20,000 rows)",
            "split": "90/10",
            "metrics": {
                "accuracy": 91.75,
                "auc_roc": 0.9581,
                "ndcg_10": 0.9707
            },
            "features": [
                "user_interest_profile", "topic_similarity_score",
                "historical_engagement", "difficulty_match",
                "concept_mastery_level", "diversity_score"
            ],
            "feature_importance": {
                "user_interest_profile": 0.6359,
                "topic_similarity_score": 0.2094,
                "historical_engagement": 0.0983,
                "difficulty_match": 0.0365,
                "concept_mastery_level": 0.0128,
                "diversity_score": 0.0072
            },
            "target": "target_relevance (binary)",
            "artifact": "topic_recommender_model.pkl",
            "icon": "🧭",
            "color": "#d4af37"
        },
        {
            "id": "mastery_gru",
            "name": "Adaptive Mastery GRU",
            "type": "Temporal Sequence Model",
            "algorithm": "PyTorch GRU (2-layer, 128 hidden)",
            "dataset": "Simulated Interactions (22,312 events, 500 users)",
            "split": "80/20 (user-level)",
            "metrics": {
                "auc_roc": 0.6745,
                "label": "Test AUC"
            },
            "features": [
                "topic_embedding (64-dim)", "difficulty_score", "watch_signal"
            ],
            "target": "mastery_probability per topic",
            "artifact": "mastery_model.pt",
            "icon": "🔮",
            "color": "#ec4899"
        }
    ]
}

with open(os.path.join(FRONTEND_PUBLIC, "ml_models_overview.json"), "w") as f:
    json.dump(models_overview, f, indent=2)
print("✅ Exported ml_models_overview.json")

# ──────────────────────────────────────────────
# 2. Adaptive Engine Recommendations
# ──────────────────────────────────────────────
difficulty_path = os.path.join(ADAPTIVE_ARTIFACTS, "difficulty_scores.csv")
if os.path.exists(difficulty_path):
    diff_df = pd.read_csv(difficulty_path)
    
    # Build a sample adaptive engine output
    adaptive_data = {
        "engine": "Adaptive Learning Engine",
        "modules": [
            {"name": "Knowledge Graph", "nodes": 871, "edges": 904, "topics": 29},
            {"name": "Node2Vec Embeddings", "dimensions": 64, "walks": 174200},
            {"name": "Difficulty Estimation", "videos_scored": len(diff_df), "mean": round(diff_df["difficulty_score"].mean(), 3), "std": round(diff_df["difficulty_score"].std(), 3)},
            {"name": "Mastery GRU", "users": 500, "interactions": 22312, "best_auc": 0.6745},
            {"name": "Mastery Propagation", "decay_alpha": 0.3},
            {"name": "ZPD Recommender", "zpd_range": "0.1-0.4"}
        ],
        "difficulty_distribution": {
            "easy": int((diff_df["difficulty_score"] < 0.3).sum()),
            "medium": int(((diff_df["difficulty_score"] >= 0.3) & (diff_df["difficulty_score"] < 0.6)).sum()),
            "hard": int(((diff_df["difficulty_score"] >= 0.6) & (diff_df["difficulty_score"] < 0.8)).sum()),
            "expert": int((diff_df["difficulty_score"] >= 0.8).sum())
        },
        "sample_recommendations": [
            {"title": row.get("title", "")[:70], "topic": int(row["topic"]), "difficulty": round(row["difficulty_score"], 3), "channel": str(row.get("channel", ""))}
            for _, row in diff_df.sort_values("difficulty_score").head(10).iterrows()
        ],
        "top_difficult": [
            {"title": row.get("title", "")[:70], "topic": int(row["topic"]), "difficulty": round(row["difficulty_score"], 3), "channel": str(row.get("channel", ""))}
            for _, row in diff_df.sort_values("difficulty_score", ascending=False).head(10).iterrows()
        ]
    }

    with open(os.path.join(FRONTEND_PUBLIC, "adaptive_engine_data.json"), "w") as f:
        json.dump(adaptive_data, f, indent=2)
    print("✅ Exported adaptive_engine_data.json")
else:
    print("⚠️  No difficulty_scores.csv found — skipping adaptive engine export")

print("\nDone! All frontend data exported.")
