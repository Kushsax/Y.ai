"""
y.ai Recommendation Engine — EASE + XAI-Constrained Re-ranking

Implements the multi-stage recommendation pipeline from RECSYS_ML.md:
1. Candidate Generation (EASE collaborative filtering)
2. Scoring (feature-based relevance)
3. XAI-Constrained Re-ranking (consistency, counterfactual alignment, MMR diversity)
"""
import numpy as np
from dataclasses import dataclass, field
from typing import Optional


# ─── Topic Catalog ──────────────────────────────────
TOPIC_CATALOG = [
    {"id": "t001", "title": "Introduction to Calculus", "domain": "Mathematics", "difficulty": 0.3, "prereqs": [], "skills": ["derivatives", "limits"]},
    {"id": "t002", "title": "Linear Algebra Fundamentals", "domain": "Mathematics", "difficulty": 0.4, "prereqs": [], "skills": ["matrices", "vectors"]},
    {"id": "t003", "title": "Probability & Statistics", "domain": "Mathematics", "difficulty": 0.4, "prereqs": [], "skills": ["distributions", "hypothesis_testing"]},
    {"id": "t004", "title": "Python for Data Science", "domain": "Programming", "difficulty": 0.2, "prereqs": [], "skills": ["python", "numpy", "pandas"]},
    {"id": "t005", "title": "Machine Learning Basics", "domain": "Computer Science", "difficulty": 0.5, "prereqs": ["t002", "t003"], "skills": ["regression", "classification"]},
    {"id": "t006", "title": "Deep Learning with PyTorch", "domain": "Computer Science", "difficulty": 0.7, "prereqs": ["t002", "t005"], "skills": ["neural_networks", "backpropagation"]},
    {"id": "t007", "title": "Natural Language Processing", "domain": "Computer Science", "difficulty": 0.7, "prereqs": ["t005", "t006"], "skills": ["tokenization", "transformers"]},
    {"id": "t008", "title": "Computer Vision", "domain": "Computer Science", "difficulty": 0.7, "prereqs": ["t006"], "skills": ["cnn", "image_classification"]},
    {"id": "t009", "title": "Reinforcement Learning", "domain": "Computer Science", "difficulty": 0.8, "prereqs": ["t003", "t005"], "skills": ["mdp", "policy_gradient"]},
    {"id": "t010", "title": "Graph Neural Networks", "domain": "Computer Science", "difficulty": 0.8, "prereqs": ["t006", "t002"], "skills": ["gnn", "node_classification"]},
    {"id": "t011", "title": "Data Structures & Algorithms", "domain": "Computer Science", "difficulty": 0.4, "prereqs": ["t004"], "skills": ["sorting", "trees", "graphs"]},
    {"id": "t012", "title": "Web Development with React", "domain": "Programming", "difficulty": 0.4, "prereqs": [], "skills": ["react", "javascript", "css"]},
    {"id": "t013", "title": "Database Design (SQL)", "domain": "Programming", "difficulty": 0.3, "prereqs": [], "skills": ["sql", "normalization"]},
    {"id": "t014", "title": "Cloud & DevOps Essentials", "domain": "Technology", "difficulty": 0.5, "prereqs": ["t004"], "skills": ["docker", "kubernetes", "ci_cd"]},
    {"id": "t015", "title": "Explainable AI (XAI)", "domain": "Computer Science", "difficulty": 0.7, "prereqs": ["t005"], "skills": ["shap", "lime", "counterfactuals"]},
    {"id": "t016", "title": "Causal Inference", "domain": "Mathematics", "difficulty": 0.8, "prereqs": ["t003", "t005"], "skills": ["do_calculus", "dag", "treatment_effect"]},
    {"id": "t017", "title": "Time Series Analysis", "domain": "Mathematics", "difficulty": 0.6, "prereqs": ["t003"], "skills": ["arima", "forecasting"]},
    {"id": "t018", "title": "Recommender Systems", "domain": "Computer Science", "difficulty": 0.6, "prereqs": ["t002", "t005"], "skills": ["collaborative_filtering", "matrix_factorization"]},
    {"id": "t019", "title": "MLOps & Model Deployment", "domain": "Technology", "difficulty": 0.6, "prereqs": ["t005", "t014"], "skills": ["mlflow", "monitoring", "drift"]},
    {"id": "t020", "title": "Ethics in AI", "domain": "General", "difficulty": 0.3, "prereqs": [], "skills": ["fairness", "bias", "transparency"]},
]


@dataclass
class Recommendation:
    topic_id: str
    title: str
    domain: str
    difficulty: float
    score: float
    reason: str
    explanation_factors: list = field(default_factory=list)
    why_items: list = field(default_factory=list)  # EASE "because you studied X"
    cf_alignment: float = 0.0
    diversity_contribution: float = 0.0


class EASERecommender:
    """
    EASE (Embarrassingly Shallow AutoEncoders for Sparse Data) — Steck 2019.
    Closed-form solution with interpretable item-item similarity matrix.
    """

    def __init__(self, lambda_: float = 100.0):
        self.lambda_ = lambda_
        self.item_item_matrix: Optional[np.ndarray] = None
        self.n_items = len(TOPIC_CATALOG)
        self._init_synthetic_interactions()

    def _init_synthetic_interactions(self):
        """Generate synthetic interaction matrix for demo."""
        np.random.seed(42)
        n_users = 200

        # Realistic interaction patterns (correlated by domain)
        interaction = np.zeros((n_users, self.n_items))
        for u in range(n_users):
            # Each user has 1-2 main domains
            primary = np.random.choice(["Mathematics", "Computer Science", "Programming", "Technology"])
            for i, topic in enumerate(TOPIC_CATALOG):
                # Higher interaction probability if domain matches
                base_prob = 0.15
                if topic["domain"] == primary:
                    base_prob = 0.6
                # Difficulty gate — easier topics more likely
                base_prob *= (1.1 - topic["difficulty"])
                if np.random.random() < base_prob:
                    interaction[u, i] = 1.0

        self._fit(interaction)

    def _fit(self, interaction_matrix: np.ndarray):
        """Closed-form EASE: B = I - P · diag(1/diag(P)) where P = (X'X + λI)^{-1}"""
        G = interaction_matrix.T @ interaction_matrix
        G += self.lambda_ * np.eye(G.shape[0])
        P = np.linalg.inv(G)
        B = P / (-np.diag(P))
        np.fill_diagonal(B, 0)
        self.item_item_matrix = B

    def recommend(
        self,
        learner_history: list[str],
        n: int = 10,
    ) -> list[dict]:
        """
        Generate candidates from EASE item-item similarity.
        Returns scored topics with "because you studied X" explanations.
        """
        if self.item_item_matrix is None:
            return []

        topic_ids = [t["id"] for t in TOPIC_CATALOG]
        history_indices = [topic_ids.index(h) for h in learner_history if h in topic_ids]

        if not history_indices:
            # Cold start — return popular items
            return self._cold_start_recommendations(n)

        # Compute predicted scores
        user_vector = np.zeros(self.n_items)
        for idx in history_indices:
            user_vector[idx] = 1.0

        scores = user_vector @ self.item_item_matrix

        # Zero out already-seen items
        for idx in history_indices:
            scores[idx] = -np.inf

        # Build results with explanations
        results = []
        top_indices = np.argsort(scores)[::-1][:n * 2]  # over-generate for reranking

        for idx in top_indices:
            if scores[idx] <= 0:
                continue
            topic = TOPIC_CATALOG[idx]

            # EASE explanation: which history items drove this rec?
            why_items = []
            for h_idx in history_indices:
                weight = float(self.item_item_matrix[h_idx, idx])
                if weight > 0.01:
                    why_items.append({
                        "topic": TOPIC_CATALOG[h_idx]["title"],
                        "weight": round(weight, 3),
                    })
            why_items.sort(key=lambda x: x["weight"], reverse=True)

            results.append({
                "topic_id": topic["id"],
                "title": topic["title"],
                "domain": topic["domain"],
                "difficulty": topic["difficulty"],
                "score": round(float(scores[idx]), 4),
                "why_items": why_items[:3],
                "skills": topic.get("skills", []),
            })

        return results[:n]

    def _cold_start_recommendations(self, n: int) -> list[dict]:
        """Recommend beginner-friendly content for new users."""
        starters = sorted(TOPIC_CATALOG, key=lambda t: t["difficulty"])
        return [
            {
                "topic_id": t["id"],
                "title": t["title"],
                "domain": t["domain"],
                "difficulty": t["difficulty"],
                "score": round(1.0 - t["difficulty"], 4),
                "why_items": [{"topic": "Getting Started", "weight": 1.0}],
                "skills": t.get("skills", []),
            }
            for t in starters[:n]
        ]


def xai_constrained_rerank(
    candidates: list[dict],
    learner_features: dict,
    top_3_historical: list[str] = None,
    counterfactual_actions: list[str] = None,
) -> list[dict]:
    """
    XAI-constrained re-ranking from RECSYS_ML.md:
    1. Base score (0.6 weight)
    2. Consistency bonus — aligns with historical explanation features (0.2)
    3. Counterfactual alignment — addresses flip path (0.15)
    4. Diversity penalty — MMR (0.05)
    """
    if not candidates:
        return []

    top_3_historical = top_3_historical or ["knowledge_gap_count", "sessions_last_7_days", "avg_quiz_score"]
    counterfactual_actions = counterfactual_actions or ["close knowledge gaps", "increase study sessions"]

    # Feature-to-topic relevance mapping
    FEATURE_TOPIC_MAP = {
        "knowledge_gap_count": ["Foundational", "Introduction", "Basics", "Fundamentals"],
        "sessions_last_7_days": ["Practice", "Projects", "Web Development"],
        "avg_quiz_score": ["Advanced", "Deep", "Reinforcement"],
        "streak_days": ["Ethics", "MLOps", "Cloud"],
        "concept_graph_density": ["Graph", "Causal", "Recommender"],
    }

    selected_domains = set()
    reranked = []

    for candidate in candidates:
        base_score = candidate.get("score", 0.5)

        # Consistency bonus
        consistency_bonus = 0.0
        for feat in top_3_historical:
            keywords = FEATURE_TOPIC_MAP.get(feat, [])
            if any(kw.lower() in candidate["title"].lower() for kw in keywords):
                consistency_bonus += 0.3

        # Counterfactual alignment
        cf_alignment = 0.0
        gap_count = learner_features.get("knowledge_gap_count", 14)
        if gap_count > 15 and candidate["difficulty"] < 0.4:
            cf_alignment = 0.4  # Recommend easier content to close gaps
        elif gap_count < 10 and candidate["difficulty"] > 0.5:
            cf_alignment = 0.3  # Push to advanced

        # MMR diversity penalty
        diversity_penalty = 0.0
        if candidate["domain"] in selected_domains:
            diversity_penalty = 0.3

        final_score = (
            0.6 * base_score
            + 0.2 * consistency_bonus
            + 0.15 * cf_alignment
            - 0.05 * diversity_penalty
        )

        candidate["final_score"] = round(final_score, 4)
        candidate["consistency_bonus"] = round(consistency_bonus, 4)
        candidate["cf_alignment"] = round(cf_alignment, 4)
        candidate["diversity_penalty"] = round(diversity_penalty, 4)

        reranked.append(candidate)
        selected_domains.add(candidate["domain"])

    reranked.sort(key=lambda c: c["final_score"], reverse=True)

    # Add rank and human-readable reason
    for i, rec in enumerate(reranked):
        rec["rank"] = i + 1
        reasons = []
        if rec["cf_alignment"] > 0:
            reasons.append("addresses your knowledge gaps")
        if rec["consistency_bonus"] > 0:
            reasons.append("aligns with your learning pattern")
        if rec["why_items"]:
            top_why = rec["why_items"][0]["topic"]
            reasons.append(f"related to {top_why}")
        rec["reason"] = " • ".join(reasons) if reasons else "high relevance score"

    return reranked


# Singleton
_recommender = EASERecommender()


def get_recommendations(
    learner_history: list[str],
    learner_features: dict,
    n: int = 5,
) -> list[dict]:
    """Full pipeline: EASE candidates → XAI re-ranking → top-N."""
    candidates = _recommender.recommend(learner_history, n=n * 3)
    reranked = xai_constrained_rerank(candidates, learner_features)
    return reranked[:n]
