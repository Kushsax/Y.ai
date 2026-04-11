"""
Transformer-Based Recommendation Engine with xAI-Ready Architecture.

Two-Stage Pipeline:
  Stage 1 — Candidate Retrieval: SentenceTransformer encodes user interest
             query, retrieves top-K candidates via cosine similarity.
  Stage 2 — Decomposable Re-Ranking: Multi-signal scoring with per-feature
             attribution (content_sim, topic_match, difficulty_fit, diversity,
             graph_proximity) designed for downstream xAI explainability.

Architecture decisions for xAI:
  - Each scoring component is computed independently and stored
  - Final score is a weighted linear combination (fully decomposable)
  - Feature contributions can be directly read as explanations
  - Counterfactual: flip any signal → new score
"""
import numpy as np
import pandas as pd
import pickle
import json
import os
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
from collections import Counter

# Paths
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
ADAPTIVE_ARTIFACTS = os.path.join(PROJECT_ROOT, "backend", "app", "adaptive_engine", "artifacts")
DATA_SCRAPER = os.path.join(PROJECT_ROOT, "data-scraper")
FRONTEND_PUBLIC = os.path.join(PROJECT_ROOT, "frontend", "public")
SBERT_MODEL = "all-MiniLM-L6-v2"

# ──────────────────────────────────────────────
# Stage 1: Candidate Retrieval
# ──────────────────────────────────────────────

class TransformerRetriever:
    """Uses SentenceTransformer to retrieve top-K candidates via embedding similarity."""

    def __init__(self):
        print("[RecSys] Loading SentenceTransformer...")
        self.model = SentenceTransformer(SBERT_MODEL)

        print("[RecSys] Loading precomputed video embeddings...")
        self.video_embeddings = np.load(os.path.join(ADAPTIVE_ARTIFACTS, "semantic_embeddings.npy"))

        self.diff_df = pd.read_csv(os.path.join(ADAPTIVE_ARTIFACTS, "difficulty_scores.csv"))
        self.topics_df = pd.read_csv(os.path.join(DATA_SCRAPER, "clustered_topics.csv"))
        self.topics_df = self.topics_df[self.topics_df["topic"] != -1].reset_index(drop=True)

        # Load graph embeddings
        with open(os.path.join(ADAPTIVE_ARTIFACTS, "node_embeddings.pkl"), "rb") as f:
            self.node_embeddings = pickle.load(f)

        # Load graph metrics
        self.graph_metrics = pd.read_csv(os.path.join(ADAPTIVE_ARTIFACTS, "graph_metrics.csv"))

        # Topic info for human-readable labels
        self.topic_info = pd.read_csv(os.path.join(DATA_SCRAPER, "topic_info.csv"))

        print(f"[RecSys] Loaded {len(self.video_embeddings)} video embeddings ({self.video_embeddings.shape[1]}-dim)")

    def encode_user_interest(self, interests: list[str]) -> np.ndarray:
        """Encode user interest strings into a single profile vector."""
        embeddings = self.model.encode(interests)
        # Mean pooling across all interest signals
        profile = np.mean(embeddings, axis=0)
        return profile

    def retrieve_candidates(self, profile_vector: np.ndarray, top_k: int = 50) -> list[dict]:
        """Retrieve top-K candidates by cosine similarity to user profile."""
        similarities = cosine_similarity([profile_vector], self.video_embeddings)[0]

        # Get top-K indices
        top_indices = np.argsort(similarities)[::-1][:top_k]

        candidates = []
        for idx in top_indices:
            if idx >= len(self.diff_df):
                continue

            row = self.diff_df.iloc[idx]
            topic_row = self.topics_df.iloc[idx] if idx < len(self.topics_df) else None

            candidates.append({
                "video_idx": int(idx),
                "title": str(row.get("title", "")),
                "channel": str(row.get("channel", "")),
                "topic": int(row.get("topic", -1)),
                "difficulty": float(row.get("difficulty_score", 0.5)),
                "semantic_complexity": float(row.get("semantic_complexity", 0.5)),
                "structural_difficulty": float(row.get("structural_difficulty", 0.5)),
                "content_similarity": float(similarities[idx]),
                "description": str(topic_row.get("description", ""))[:200] if topic_row is not None else "",
                "query": str(topic_row.get("query", "")) if topic_row is not None else "",
                "url": str(topic_row.get("url", "")) if topic_row is not None else ""
            })

        return candidates


# ──────────────────────────────────────────────
# Stage 2: Decomposable Re-Ranker (xAI-Ready)
# ──────────────────────────────────────────────

class DecomposableReRanker:
    """
    xAI-Ready re-ranking model.

    Each scoring signal is computed independently and stored.
    The final score is a linear combination with known weights,
    making it fully decomposable for explainability.

    Signals:
      1. content_similarity — how well the content matches user interests
      2. difficulty_fit    — how appropriate the difficulty level is
      3. topic_diversity   — reward for covering different topics
      4. graph_proximity   — closeness in the knowledge graph
      5. novelty           — penalize redundant recommendations
    """

    # Signal weights (learnable / tunable)
    WEIGHTS = {
        "content_similarity": 0.40,
        "difficulty_fit": 0.20,
        "topic_diversity": 0.15,
        "graph_proximity": 0.15,
        "novelty": 0.10,
    }

    def __init__(self, user_mastery: dict = None, preferred_difficulty: float = 0.4):
        self.user_mastery = user_mastery or {}
        self.preferred_difficulty = preferred_difficulty

    def compute_difficulty_fit(self, difficulty: float) -> float:
        """How well the content difficulty matches the user's target zone."""
        distance = abs(difficulty - self.preferred_difficulty)
        return max(0, 1.0 - distance * 2)

    def compute_topic_diversity(self, topic: int, topic_counts: Counter) -> float:
        """Reward for recommending from underrepresented topics."""
        if not topic_counts:
            return 1.0
        count = topic_counts.get(topic, 0)
        max_count = max(topic_counts.values()) if topic_counts.values() else 1
        return 1.0 - (count / (max_count + 1))

    def compute_graph_proximity(self, topic: int, node_embeddings: dict) -> float:
        """Proximity score based on graph embedding distance to user's mastered topics."""
        if not self.user_mastery or not node_embeddings:
            return 0.5  # Neutral

        target_emb = node_embeddings.get(f"topic_{topic}")
        if target_emb is None:
            return 0.5

        # Compute average proximity to mastered topics
        proximities = []
        for mastered_topic, mastery_level in self.user_mastery.items():
            mastered_emb = node_embeddings.get(f"topic_{mastered_topic}")
            if mastered_emb is not None and mastery_level > 0.3:
                sim = float(np.dot(target_emb, mastered_emb) / (
                    np.linalg.norm(target_emb) * np.linalg.norm(mastered_emb) + 1e-8
                ))
                proximities.append(sim)

        return float(np.mean(proximities)) if proximities else 0.5

    def compute_novelty(self, video_idx: int, already_recommended: set) -> float:
        """Penalize if similar content was already recommended."""
        return 0.0 if video_idx in already_recommended else 1.0

    def rerank(self, candidates: list[dict], node_embeddings: dict) -> list[dict]:
        """
        Re-rank candidates with decomposable per-signal scoring.
        Each candidate gets a breakdown dict for xAI.
        """
        topic_counts = Counter()
        already_recommended = set()
        scored = []

        for cand in candidates:
            topic = cand["topic"]
            video_idx = cand["video_idx"]

            # Compute each signal independently
            signals = {
                "content_similarity": cand["content_similarity"],
                "difficulty_fit": self.compute_difficulty_fit(cand["difficulty"]),
                "topic_diversity": self.compute_topic_diversity(topic, topic_counts),
                "graph_proximity": self.compute_graph_proximity(topic, node_embeddings),
                "novelty": self.compute_novelty(video_idx, already_recommended),
            }

            # Linear combination (fully decomposable)
            total = sum(self.WEIGHTS[k] * signals[k] for k in signals)

            # xAI attribution: how much each signal contributed
            attribution = {
                k: round(self.WEIGHTS[k] * signals[k], 4)
                for k in signals
            }

            cand["final_score"] = round(total, 4)
            cand["signals"] = {k: round(v, 4) for k, v in signals.items()}
            cand["attribution"] = attribution
            cand["dominant_signal"] = max(attribution, key=attribution.get)

            # Generate natural language explanation
            cand["explanation"] = self._generate_explanation(signals, attribution, cand)

            scored.append(cand)
            topic_counts[topic] += 1
            already_recommended.add(video_idx)

        scored.sort(key=lambda x: x["final_score"], reverse=True)

        # Assign ranks
        for i, item in enumerate(scored):
            item["rank"] = i + 1

        return scored

    def _generate_explanation(self, signals: dict, attribution: dict, cand: dict) -> str:
        """Generate a human-readable xAI explanation for the recommendation."""
        dominant = max(attribution, key=attribution.get)
        reasons = []

        if signals["content_similarity"] > 0.6:
            reasons.append("strongly matches your learning interests")
        elif signals["content_similarity"] > 0.3:
            reasons.append("aligns with your current study topics")

        if signals["difficulty_fit"] > 0.7:
            reasons.append("difficulty level is ideal for your current stage")
        elif signals["difficulty_fit"] < 0.3:
            reasons.append("may challenge you outside your comfort zone")

        if signals["topic_diversity"] > 0.7:
            reasons.append("introduces a fresh topic area")

        if signals["graph_proximity"] > 0.6:
            reasons.append("closely related to topics you've already explored")

        if not reasons:
            reasons.append("balances relevance, difficulty, and diversity")

        return "; ".join(reasons).capitalize()


# ──────────────────────────────────────────────
# Full Pipeline
# ──────────────────────────────────────────────

def generate_recommendations(
    user_interests: list[str] = None,
    preferred_difficulty: float = 0.4,
    top_n: int = 15
) -> dict:
    """
    Full two-stage transformer recommendation pipeline.

    Args:
        user_interests: List of natural language interest descriptions
        preferred_difficulty: User's preferred difficulty [0,1]
        top_n: Number of final recommendations
    """
    if user_interests is None:
        user_interests = [
            "machine learning and neural networks",
            "algorithms and data structures",
            "competitive programming",
            "web development with React",
            "mathematics and discrete math"
        ]

    print("=" * 60)
    print("TRANSFORMER-BASED RECOMMENDATION ENGINE")
    print("=" * 60)

    # Stage 1: Retrieve candidates
    retriever = TransformerRetriever()
    profile = retriever.encode_user_interest(user_interests)
    print(f"\n[Stage 1] User profile encoded ({len(profile)}-dim)")

    candidates = retriever.retrieve_candidates(profile, top_k=50)
    print(f"[Stage 1] Retrieved {len(candidates)} candidates")

    # Stage 2: Re-rank with decomposable scoring
    # Simulate a user mastery vector (from the GRU model or placeholder)
    simulated_mastery = {}
    unique_topics = set(c["topic"] for c in candidates)
    np.random.seed(42)
    for t in unique_topics:
        simulated_mastery[t] = np.random.uniform(0.0, 0.5)

    reranker = DecomposableReRanker(
        user_mastery=simulated_mastery,
        preferred_difficulty=preferred_difficulty
    )
    ranked = reranker.rerank(candidates, retriever.node_embeddings)
    top_recs = ranked[:top_n]

    print(f"\n[Stage 2] Re-ranked → Top {top_n} recommendations:")
    for rec in top_recs:
        print(f"  [{rec['rank']:2d}] {rec['final_score']:.4f} | "
              f"T{rec['topic']:2d} D={rec['difficulty']:.2f} | "
              f"{rec['dominant_signal']:20s} | {rec['title'][:55]}")

    # Build topic labels
    topic_labels = {}
    for _, row in retriever.topic_info.iterrows():
        tid = int(row["Topic"])
        if tid != -1:
            try:
                import ast
                rep = ast.literal_eval(row["Representation"])
                topic_labels[tid] = ", ".join(rep[:3])
            except:
                topic_labels[tid] = f"Topic {tid}"

    # Export to frontend JSON
    output = {
        "engine": "Two-Stage Transformer RecSys",
        "architecture": {
            "stage_1": "SentenceTransformer (all-MiniLM-L6-v2) — 384-dim embedding retrieval",
            "stage_2": "Decomposable Linear Re-Ranker — 5 signals × learned weights",
            "xai_ready": True,
            "signals": list(DecomposableReRanker.WEIGHTS.keys()),
            "weights": DecomposableReRanker.WEIGHTS
        },
        "user_interests": user_interests,
        "preferred_difficulty": preferred_difficulty,
        "n_candidates_retrieved": len(candidates),
        "n_recommendations": len(top_recs),
        "n_total_videos": len(retriever.diff_df),
        "topic_labels": topic_labels,
        "recommendations": [
            {
                "rank": rec["rank"],
                "title": rec["title"],
                "channel": rec["channel"],
                "topic": rec["topic"],
                "topic_label": topic_labels.get(rec["topic"], f"Topic {rec['topic']}"),
                "difficulty": rec["difficulty"],
                "url": rec.get("url", ""),
                "final_score": rec["final_score"],
                "signals": rec["signals"],
                "attribution": rec["attribution"],
                "dominant_signal": rec["dominant_signal"],
                "explanation": rec["explanation"],
            }
            for rec in top_recs
        ]
    }

    json_path = os.path.join(FRONTEND_PUBLIC, "transformer_recommendations.json")
    with open(json_path, "w") as f:
        json.dump(output, f, indent=2)
    print(f"\n[Export] Saved to {json_path}")

    return output


if __name__ == "__main__":
    generate_recommendations()
