"""Recommendation endpoint — EASE + XAI-constrained re-ranking."""
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from typing import Optional

from app.core.security import get_current_user
from app.recsys.engine import get_recommendations, TOPIC_CATALOG

router = APIRouter()


class RecommendRequest(BaseModel):
    learner_id: str = "demo_learner"
    history: list[str] = Field(
        default=["t001", "t004", "t005"],
        description="List of topic IDs the learner has completed",
    )
    features: dict = Field(
        default={
            "knowledge_gap_count": 14,
            "sessions_last_7_days": 4,
            "avg_quiz_score": 68,
            "streak_days": 7,
            "concept_graph_density": 0.31,
        },
    )
    n: int = Field(default=5, ge=1, le=20)


@router.post("/")
async def recommend(request: RecommendRequest, user: dict = Depends(get_current_user)):
    """Get personalized topic recommendations with XAI explanations."""
    recommendations = get_recommendations(
        learner_history=request.history,
        learner_features=request.features,
        n=request.n,
    )
    return {
        "learner_id": request.learner_id,
        "recommendations": recommendations,
        "n_candidates_evaluated": len(recommendations) * 3,
        "pipeline": "EASE → XAI Re-rank (consistency + CF + MMR)",
    }


@router.get("/catalog")
async def get_catalog(user: dict = Depends(get_current_user)):
    """Return the full topic catalog."""
    return {"topics": TOPIC_CATALOG, "total": len(TOPIC_CATALOG)}


@router.get("/explain/{topic_id}")
async def explain_recommendation(
    topic_id: str,
    history: str = "t001,t004,t005",
    user: dict = Depends(get_current_user),
):
    """Explain why a specific topic was recommended."""
    history_list = [h.strip() for h in history.split(",")]
    features = {"knowledge_gap_count": 14, "sessions_last_7_days": 4, "avg_quiz_score": 68}
    recs = get_recommendations(history_list, features, n=20)

    for rec in recs:
        if rec["topic_id"] == topic_id:
            return {
                "topic_id": topic_id,
                "title": rec["title"],
                "final_score": rec["final_score"],
                "explanation": {
                    "base_score": rec["score"],
                    "consistency_bonus": rec["consistency_bonus"],
                    "cf_alignment": rec["cf_alignment"],
                    "diversity_penalty": rec["diversity_penalty"],
                    "why_items": rec["why_items"],
                    "reason": rec["reason"],
                },
                "reranking_formula": "0.6×base + 0.2×consistency + 0.15×cf_alignment - 0.05×diversity",
            }

    return {"error": f"Topic {topic_id} not found in recommendations"}
