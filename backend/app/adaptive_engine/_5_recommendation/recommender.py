"""
Module 5: Recommendation & Learning Path Engine.

Zone of Proximal Development (ZPD) aware recommender that suggests
content slightly above current mastery level, prioritizing weak areas
and prerequisite completion.
"""
import numpy as np
import pandas as pd
import pickle
import sys, os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from adaptive_engine.config import (
    DIFFICULTY_SCORES_CSV, CLUSTERED_TOPICS_CSV,
    ZPD_LOWER, ZPD_UPPER, ZPD_WEIGHT, WEAKNESS_WEIGHT, PREREQ_WEIGHT
)


def zpd_score(difficulty: float, mastery: float) -> float:
    """
    Score how well a video's difficulty matches the learner's ZPD.
    Ideal: difficulty is slightly above current mastery.
    """
    gap = difficulty - mastery
    if ZPD_LOWER <= gap <= ZPD_UPPER:
        # Perfect zone — score based on how centered in the ZPD
        center = (ZPD_LOWER + ZPD_UPPER) / 2
        distance_from_center = abs(gap - center)
        max_distance = (ZPD_UPPER - ZPD_LOWER) / 2
        return 1.0 - (distance_from_center / max_distance)
    elif gap < ZPD_LOWER:
        # Too easy — mild penalty
        return max(0, 0.3 - abs(gap - ZPD_LOWER) * 2)
    else:
        # Too hard — stronger penalty
        return max(0, 0.2 - abs(gap - ZPD_UPPER) * 1.5)


def recommend(mastery_vector: dict, watched_videos: set = None,
              top_n: int = 10) -> pd.DataFrame:
    """
    Recommend next learning content based on user mastery state.

    Args:
        mastery_vector: dict mapping topic_id → mastery [0,1]
        watched_videos: set of video indices already watched
        top_n: number of recommendations to return

    Returns:
        DataFrame of recommended videos with scores
    """
    if watched_videos is None:
        watched_videos = set()

    # Load video data
    diff_df = pd.read_csv(DIFFICULTY_SCORES_CSV)
    topics_df = pd.read_csv(CLUSTERED_TOPICS_CSV)
    topics_df = topics_df[topics_df["topic"] != -1].reset_index(drop=True)

    scores = []
    for idx, row in diff_df.iterrows():
        video_idx = int(row.get("video_idx", idx))

        # Skip already watched
        if video_idx in watched_videos:
            continue

        difficulty = float(row["difficulty_score"])
        topic_id = int(row["topic"])
        topic_mastery = mastery_vector.get(topic_id, 0.0)

        # 1. ZPD Score
        z_score = zpd_score(difficulty, topic_mastery)

        # 2. Weakness Score (higher for topics with low mastery)
        weakness_score = 1.0 - topic_mastery

        # 3. Prerequisite Score (simplified: assume easier topics in same
        #    domain are prerequisites. Higher mastery on easier content = better)
        topic_videos = diff_df[diff_df["topic"] == topic_id]
        easier_videos = topic_videos[topic_videos["difficulty_score"] < difficulty]
        if len(easier_videos) > 0:
            prereq_score = topic_mastery  # Already have some mastery = prereqs met
        else:
            prereq_score = 1.0  # No prerequisites

        # Combined score
        total_score = (
            ZPD_WEIGHT * z_score +
            WEAKNESS_WEIGHT * weakness_score +
            PREREQ_WEIGHT * prereq_score
        )

        scores.append({
            "video_idx": video_idx,
            "title": row.get("title", "Unknown"),
            "topic": topic_id,
            "channel": row.get("channel", ""),
            "difficulty": difficulty,
            "topic_mastery": topic_mastery,
            "zpd_score": z_score,
            "weakness_score": weakness_score,
            "prereq_score": prereq_score,
            "total_score": total_score
        })

    result = pd.DataFrame(scores)
    result = result.sort_values("total_score", ascending=False).head(top_n)

    return result.reset_index(drop=True)


def demonstrate_recommendations():
    """Demo: show recommendations for a sample user."""
    print("[Module 5] Generating sample recommendations...")

    # Simulate a user with partial mastery
    diff_df = pd.read_csv(DIFFICULTY_SCORES_CSV)
    unique_topics = diff_df["topic"].unique()

    mastery = {}
    np.random.seed(42)
    for tid in unique_topics:
        mastery[int(tid)] = np.random.uniform(0.0, 0.6)

    print(f"  → User mastery across {len(mastery)} topics")
    recs = recommend(mastery, watched_videos=set(), top_n=10)

    print("\n  Top 10 Recommendations:")
    for _, row in recs.iterrows():
        print(f"    [{row['total_score']:.3f}] T{int(row['topic'])} | "
              f"D={row['difficulty']:.2f} | M={row['topic_mastery']:.2f} | "
              f"{row['title'][:60]}")


if __name__ == "__main__":
    demonstrate_recommendations()
