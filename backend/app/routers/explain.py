"""Multi-layer explanation endpoint."""
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.core.security import get_current_user
from app.routers.predict import LearnerFeatures, compute_mock_prediction

router = APIRouter()


class ExplainRequest(BaseModel):
    learner_id: str = "demo_learner"
    features: LearnerFeatures = LearnerFeatures()
    audience: str = "learner"  # "learner" or "instructor"


LEARNER_TEMPLATE = (
    "Your learning progress shows {dominant}. "
    "The main factor is {top1}, followed by {top2} and {top3}. "
    "Keep going — small consistent improvements make a big difference!"
)

INSTRUCTOR_TEMPLATE = (
    "Model: gbt_v1.0 | Confidence: {confidence:.0%} | Stability: {stability:.2f}\n"
    "Dominant concept: {dominant} (SHAP sum: {dom_score:.3f})\n"
    "Top features: {top1} ({shap1:+.3f}), {top2} ({shap2:+.3f}), {top3} ({shap3:+.3f})\n"
    "Trust Score: {trust:.2f} ({trust_label})"
)


@router.post("/")
async def explain(request: ExplainRequest, user: dict = Depends(get_current_user)):
    prediction = compute_mock_prediction(request.features)
    expl = prediction["explanation"]
    shap = expl["feature_level"]["shap_values"]
    top3 = expl["feature_level"]["top_3_features"]

    data = {
        "dominant": expl["concept_level"]["dominant_concept"],
        "top1": top3[0].replace("_", " "),
        "top2": top3[1].replace("_", " "),
        "top3": top3[2].replace("_", " "),
        "shap1": shap[top3[0]],
        "shap2": shap[top3[1]],
        "shap3": shap[top3[2]],
        "confidence": prediction["model_metadata"]["confidence"],
        "stability": expl["trust_score"]["stability"],
        "trust": expl["trust_score"]["score"],
        "trust_label": expl["trust_score"]["label"],
        "dom_score": expl["concept_level"]["concept_scores"][expl["concept_level"]["dominant_concept"]],
    }

    template = LEARNER_TEMPLATE if request.audience == "learner" else INSTRUCTOR_TEMPLATE
    narration = template.format(**data)

    return {
        "prediction": prediction,
        "narration": narration,
        "audience": request.audience,
    }
