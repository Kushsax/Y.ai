"""
Module 2c: Unified difficulty scorer combining semantic + structural.

Semantic Complexity: How far a video's embedding deviates from its cluster centroid.
Structural Difficulty: Derived from graph metrics.
Final Score: Weighted combination normalized to [0, 1].
"""
import numpy as np
import pandas as pd
import pickle
from sklearn.preprocessing import MinMaxScaler
import sys, os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from adaptive_engine.config import (
    CLUSTERED_TOPICS_CSV, SEMANTIC_EMBEDDINGS_NPY,
    DIFFICULTY_SCORES_CSV, SEMANTIC_WEIGHT, STRUCTURAL_WEIGHT
)
from adaptive_engine._2_difficulty_estimation.structural_difficulty import compute_structural_difficulty


def compute_semantic_complexity(embeddings: np.ndarray, topics: np.ndarray) -> np.ndarray:
    """
    Compute semantic complexity as the cosine distance of each video
    from its topic cluster centroid. Higher distance = more unique/complex.
    """
    unique_topics = np.unique(topics)
    centroids = {}
    for tid in unique_topics:
        mask = topics == tid
        centroids[tid] = embeddings[mask].mean(axis=0)

    complexity = np.zeros(len(embeddings))
    for i in range(len(embeddings)):
        centroid = centroids[topics[i]]
        # Cosine distance
        cos_sim = np.dot(embeddings[i], centroid) / (
            np.linalg.norm(embeddings[i]) * np.linalg.norm(centroid) + 1e-8
        )
        complexity[i] = 1.0 - cos_sim  # Higher distance = more complex

    return complexity


def compute_difficulty_scores():
    """Compute unified difficulty scores for all videos."""
    print("[Module 2] Computing unified difficulty scores...")

    # Load data
    df = pd.read_csv(CLUSTERED_TOPICS_CSV)
    df = df[df["topic"] != -1].reset_index(drop=True)
    embeddings = np.load(SEMANTIC_EMBEDDINGS_NPY)

    # 1. Semantic complexity
    topics = df["topic"].values
    semantic_complexity = compute_semantic_complexity(embeddings, topics)
    scaler = MinMaxScaler()
    semantic_norm = scaler.fit_transform(semantic_complexity.reshape(-1, 1)).flatten()

    # 2. Structural difficulty
    struct_df = compute_structural_difficulty()
    structural_scores = struct_df["structural_difficulty"].values

    # Ensure alignment (both should be same length as df)
    min_len = min(len(semantic_norm), len(structural_scores))
    semantic_norm = semantic_norm[:min_len]
    structural_scores = structural_scores[:min_len]

    # 3. Combine
    difficulty = (SEMANTIC_WEIGHT * semantic_norm + STRUCTURAL_WEIGHT * structural_scores)

    # Final normalization
    difficulty = MinMaxScaler().fit_transform(difficulty.reshape(-1, 1)).flatten()

    # Build output
    result_df = df.iloc[:min_len][["title", "topic", "channel"]].copy()
    result_df["video_idx"] = range(min_len)
    result_df["semantic_complexity"] = semantic_norm
    result_df["structural_difficulty"] = structural_scores
    result_df["difficulty_score"] = difficulty

    result_df.to_csv(DIFFICULTY_SCORES_CSV, index=False)
    print(f"  → Saved difficulty scores for {len(result_df)} videos")
    print(f"  → Distribution: mean={difficulty.mean():.3f}, std={difficulty.std():.3f}")
    print(f"  → Range: [{difficulty.min():.3f}, {difficulty.max():.3f}]")

    return result_df


if __name__ == "__main__":
    compute_difficulty_scores()
