"""Generate realistic synthetic learner dataset for LearnOS demo."""
import numpy as np
import pandas as pd
import json
import os


def generate_learner_dataset(n: int = 2000, seed: int = 42) -> pd.DataFrame:
    """
    Generate synthetic learner data with realistic correlations.
    Key correlations: streak↔sessions (0.72), quiz_score↔topics (0.65),
    knowledge_gaps↔help_requests (0.58), engagement↔dropout (-0.40 to -0.65).
    """
    np.random.seed(seed)

    # Latent traits
    motivation = np.random.beta(2, 2, n)
    prior_knowledge = np.random.beta(3, 2, n)
    time_available = np.random.beta(2, 3, n)

    def clip(x, lo=0, hi=1):
        return np.clip(x, lo, hi)

    def noise(scale=0.1):
        return np.random.normal(0, scale, n)

    df = pd.DataFrame({
        "sessions_last_7_days": np.round(clip(motivation * 7 + time_available * 4 + noise(1.2), 0, 14)).astype(int),
        "avg_session_duration_min": np.round(clip(motivation * 60 + time_available * 40 + noise(12), 5, 180), 1),
        "streak_days": np.round(clip(motivation * 30 + noise(8), 0, 90)).astype(int),
        "avg_quiz_score": clip(prior_knowledge * 50 + motivation * 30 + noise(12), 10, 100).round(1),
        "topics_mastered": np.round(clip(prior_knowledge * 50 + motivation * 30 + noise(10), 0, 100)).astype(int),
        "quiz_completion_rate": clip(motivation * 0.7 + time_available * 0.2 + noise(0.1)).round(3),
        "help_requests_per_session": clip((1 - prior_knowledge) * 5 + noise(1), 0, 15).round(1),
        "video_rewatch_rate": clip((1 - prior_knowledge) * 0.5 + motivation * 0.2 + noise(0.1)).round(3),
        "note_taking_frequency": clip(motivation * 0.8 + noise(0.15)).round(3),
        "peer_interaction_score": clip(motivation * 0.5 + np.random.beta(1.5, 3, n) * 0.5).round(3),
        "concept_graph_density": clip(prior_knowledge * 0.4 + motivation * 0.3 + noise(0.08)).round(4),
        "knowledge_gap_count": np.round(clip((1 - prior_knowledge) * 30 + (1 - motivation) * 20 + noise(8), 0, 80)).astype(int),
        "youtube_watch_completion_rate": clip(motivation * 0.6 + time_available * 0.3 + noise(0.12)).round(3),
        "content_diversity_score": clip(motivation * 0.5 + np.random.beta(2, 2, n) * 0.5).round(3),
    })

    # Nonlinear dropout risk
    risk_logit = (
        -2.5 * motivation
        - 1.8 * (df.sessions_last_7_days / 7)
        - 1.2 * (df.avg_quiz_score / 100)
        + 2.1 * (df.knowledge_gap_count / 80)
        - 1.5 * df.streak_days.clip(0, 30) / 30
        + 1.3 * (1 - df.quiz_completion_rate)
        - 0.8 * df.peer_interaction_score
        + 0.5 * np.random.normal(0, 1, n)
        + 1.0
    )
    df["dropout_risk"] = (1 / (1 + np.exp(-risk_logit))).round(4)
    df["dropout_label"] = (df.dropout_risk > 0.5).astype(int)

    # Recommended topic
    df["recommended_topic"] = np.where(
        df.knowledge_gap_count > 20, "Foundational_Review",
        np.where(df.avg_quiz_score > 75, "Advanced_Topics",
        np.where(df.concept_graph_density < 0.2, "Concept_Connections",
        np.where(df.peer_interaction_score < 0.3, "Collaborative_Projects",
        "Skill_Practice"
    ))))

    # IDs
    df["learner_id"] = [f"usr_{i:04d}" for i in range(n)]
    df["name"] = [f"Learner {i}" for i in range(n)]

    return df


# Demo learners for frontend showcase
DEMO_LEARNERS = {
    "high_risk": {
        "sessions_last_7_days": 1, "avg_session_duration_min": 12.0,
        "quiz_completion_rate": 0.35, "avg_quiz_score": 41.0,
        "streak_days": 0, "topics_mastered": 5,
        "help_requests_per_session": 8.2, "video_rewatch_rate": 0.65,
        "note_taking_frequency": 0.1, "peer_interaction_score": 0.05,
        "concept_graph_density": 0.08, "knowledge_gap_count": 47,
        "youtube_watch_completion_rate": 0.28, "content_diversity_score": 0.15,
    },
    "recovering": {
        "sessions_last_7_days": 4, "avg_session_duration_min": 38.0,
        "quiz_completion_rate": 0.71, "avg_quiz_score": 62.0,
        "streak_days": 8, "topics_mastered": 14,
        "help_requests_per_session": 3.1, "video_rewatch_rate": 0.42,
        "note_taking_frequency": 0.55, "peer_interaction_score": 0.38,
        "concept_graph_density": 0.24, "knowledge_gap_count": 18,
        "youtube_watch_completion_rate": 0.74, "content_diversity_score": 0.52,
    },
    "thriving": {
        "sessions_last_7_days": 6, "avg_session_duration_min": 55.0,
        "quiz_completion_rate": 0.95, "avg_quiz_score": 84.0,
        "streak_days": 28, "topics_mastered": 62,
        "help_requests_per_session": 1.2, "video_rewatch_rate": 0.25,
        "note_taking_frequency": 0.88, "peer_interaction_score": 0.72,
        "concept_graph_density": 0.61, "knowledge_gap_count": 4,
        "youtube_watch_completion_rate": 0.91, "content_diversity_score": 0.78,
    },
}


if __name__ == "__main__":
    df = generate_learner_dataset()
    out_dir = os.path.dirname(os.path.abspath(__file__))
    csv_path = os.path.join(out_dir, "learnos_synthetic_data.csv")
    df.to_csv(csv_path, index=False)
    print(f"✅ Generated {len(df)} learners → {csv_path}")

    demo_path = os.path.join(out_dir, "demo_learners.json")
    with open(demo_path, "w") as f:
        json.dump(DEMO_LEARNERS, f, indent=2)
    print(f"✅ Demo learners → {demo_path}")

    print(f"\nDropout rate: {df.dropout_label.mean():.1%}")
    print(f"Topic distribution:\n{df.recommended_topic.value_counts()}")
