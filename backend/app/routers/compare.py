"""Multi-model comparison endpoint for parallel inference + disagreement tracking."""
from fastapi import APIRouter, Depends
from pydantic import BaseModel

from app.core.security import get_current_user
from app.routers.predict import LearnerFeatures, compute_mock_prediction

router = APIRouter()


class CompareRequest(BaseModel):
    learner_id: str = "demo_learner"
    features: LearnerFeatures = LearnerFeatures()


@router.post("/")
async def compare_models(request: CompareRequest, user: dict = Depends(get_current_user)):
    model_ids = ["pytorch", "xgboost", "sklearn"]
    predictions = []

    for model in model_ids:
        pred = compute_mock_prediction(request.features, model)
        top3 = pred["explanation"]["feature_level"]["top_3_features"]
        shap = pred["explanation"]["feature_level"]["shap_values"]
        predictions.append(
            {
                "model": model,
                "model_name": pred["model_metadata"]["model_name"],
                "risk": pred["outputs"]["dropout_risk_score"],
                "confidence": pred["model_metadata"]["confidence"],
                "top_features": [
                    {
                        "feature": feature,
                        "contribution": shap.get(feature, 0.0),
                    }
                    for feature in top3
                ],
                "raw": pred,
            }
        )

    # Build divergence rows from union of all top features.
    feature_ranks = {}
    for item in predictions:
        ranking = {
            f: i + 1
            for i, f in enumerate(item["raw"]["explanation"]["feature_level"]["top_3_features"])
        }
        feature_ranks[item["model"]] = ranking

    all_features = sorted(set().union(*[set(r.keys()) for r in feature_ranks.values()]))
    divergence_rows = []

    for feature in all_features:
        pytorch_rank = feature_ranks.get("pytorch", {}).get(feature, 99)
        xgboost_rank = feature_ranks.get("xgboost", {}).get(feature, 99)
        sklearn_rank = feature_ranks.get("sklearn", {}).get(feature, 99)
        spread = max(pytorch_rank, xgboost_rank, sklearn_rank) - min(pytorch_rank, xgboost_rank, sklearn_rank)
        status = "Divergent" if spread >= 3 else "Monitor" if spread == 2 else "Consensus"

        divergence_rows.append(
            {
                "feature": feature,
                "pytorch": pytorch_rank,
                "xgboost": xgboost_rank,
                "sklearn": sklearn_rank,
                "spread": spread,
                "status": status,
            }
        )

    risks = [item["risk"] for item in predictions]

    return {
        "learner_id": request.learner_id,
        "models": predictions,
        "divergence": divergence_rows,
        "max_risk_spread": round(max(risks) - min(risks), 4),
    }
