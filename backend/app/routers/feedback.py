"""Human-in-the-loop feedback endpoint."""
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from typing import Optional
import uuid
from datetime import datetime, timezone

from app.core.security import get_current_user

router = APIRouter()


class FeedbackRequest(BaseModel):
    explanation_id: str
    rating: int = Field(..., ge=1, le=5)
    correction_text: Optional[str] = None
    acted_on_recommendation: bool = False


# In-memory store for demo (would be PostgreSQL in production)
_feedback_store: list = []


@router.post("/")
async def submit_feedback(request: FeedbackRequest, user: dict = Depends(get_current_user)):
    feedback_id = f"fb_{uuid.uuid4().hex[:8]}"
    record = {
        "feedback_id": feedback_id,
        "learner_id": user.get("learner_id", "unknown"),
        "explanation_id": request.explanation_id,
        "rating": request.rating,
        "correction_text": request.correction_text,
        "acted_on_recommendation": request.acted_on_recommendation,
        "submitted_at": datetime.now(timezone.utc).isoformat(),
    }
    _feedback_store.append(record)

    return {
        "feedback_id": feedback_id,
        "status": "recorded",
        "message": "Feedback submitted. Queued for model refinement pipeline.",
    }


@router.get("/")
async def list_feedback(limit: int = 20, user: dict = Depends(get_current_user)):
    return {
        "feedback": _feedback_store[-limit:],
        "total": len(_feedback_store),
    }
