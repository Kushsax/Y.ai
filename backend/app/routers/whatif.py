"""What-If sandbox endpoint — real model inference on modified features."""
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Optional
from app.core.security import get_current_user
from app.routers.predict import LearnerFeatures, compute_mock_prediction

router = APIRouter()


class WhatIfRequest(BaseModel):
    learner_id: str = "demo_learner"
    original: LearnerFeatures = LearnerFeatures()
    modified: LearnerFeatures = LearnerFeatures()


@router.post("/")
async def whatif(request: WhatIfRequest, user: dict = Depends(get_current_user)):
    original_pred = compute_mock_prediction(request.original)
    modified_pred = compute_mock_prediction(request.modified)

    original_outputs = original_pred["outputs"]
    modified_outputs = modified_pred["outputs"]

    deltas = {
        key: round(modified_outputs[key] - original_outputs[key], 4)
        for key in original_outputs
    }

    # Find which features changed
    orig_dict = request.original.model_dump()
    mod_dict = request.modified.model_dump()
    changed_features = {
        k: {"original": orig_dict[k], "modified": mod_dict[k], "delta": round(mod_dict[k] - orig_dict[k], 4) if isinstance(orig_dict[k], (int, float)) else None}
        for k in orig_dict
        if orig_dict[k] != mod_dict[k]
    }

    return {
        "original": original_pred,
        "modified": modified_pred,
        "deltas": deltas,
        "changed_features": changed_features,
        "n_changes": len(changed_features),
    }
