"""
Module 2b: Compute structural difficulty from graph metrics.

Peripheral nodes (low centrality) = harder/more specialized content
Dense clusters = foundational/introductory content
High distance from core = advanced content
"""
import pandas as pd
import numpy as np
import sys, os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from adaptive_engine.config import GRAPH_METRICS_CSV, CLUSTERED_TOPICS_CSV


def compute_structural_difficulty():
    """Derive structural difficulty scores from graph metrics."""
    print("[Module 2] Computing structural difficulty...")

    metrics = pd.read_csv(GRAPH_METRICS_CSV)
    df = pd.read_csv(CLUSTERED_TOPICS_CSV)
    df = df[df["topic"] != -1].reset_index(drop=True)

    # Filter to video nodes only
    video_metrics = metrics[metrics["type"] == "video"].reset_index(drop=True)

    # Normalize each metric to [0, 1]
    def normalize(series):
        mn, mx = series.min(), series.max()
        if mx == mn:
            return pd.Series(np.full(len(series), 0.5))
        return (series - mn) / (mx - mn)

    # Low centrality = more specialized = harder
    inv_centrality = 1.0 - normalize(video_metrics["degree_centrality"])

    # Low PageRank = less foundational = harder
    inv_pagerank = 1.0 - normalize(video_metrics["pagerank"])

    # High distance from core = more advanced = harder
    dist = video_metrics["distance_to_core"].replace(-1, video_metrics["distance_to_core"].max() + 1)
    norm_distance = normalize(dist)

    # Weighted combination
    structural_diff = (0.35 * inv_centrality + 0.35 * inv_pagerank + 0.30 * norm_distance)

    video_metrics = video_metrics.copy()
    video_metrics["structural_difficulty"] = structural_diff.values

    print(f"  → Structural difficulty computed for {len(video_metrics)} videos")
    print(f"  → Mean: {structural_diff.mean():.3f}, Std: {structural_diff.std():.3f}")

    return video_metrics[["node_id", "structural_difficulty"]]


if __name__ == "__main__":
    result = compute_structural_difficulty()
    print(result.describe())
