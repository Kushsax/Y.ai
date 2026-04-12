"""
YAI Python Engines Sidecar — FastAPI server wrapping SHAP, DiCE, and DoWhy.

Ported from the existing backend/app/xai/ engines to serve as a stand-alone
XAI computation service called by the TypeScript SDK.
"""
import os, sys, logging, numpy as np, pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("yai-engines")

app = FastAPI(title="YAI Python Engines", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

# ─── Synthetic Demo Dataset ──────────────────────────────────────

FEATURES = [
    "avg_session_duration_min", "sessions_last_7_days", "quiz_completion_rate",
    "avg_quiz_score", "streak_days", "topics_mastered", "help_requests_per_session",
    "video_rewatch_rate", "note_taking_frequency", "peer_interaction_score",
    "concept_graph_density", "knowledge_gap_count", "youtube_watch_completion_rate",
    "content_diversity_score",
]

np.random.seed(42)
N_SAMPLES = 500
demo_data = pd.DataFrame({
    "avg_session_duration_min": np.random.uniform(10, 120, N_SAMPLES),
    "sessions_last_7_days": np.random.randint(0, 14, N_SAMPLES),
    "quiz_completion_rate": np.random.uniform(0.2, 1.0, N_SAMPLES),
    "avg_quiz_score": np.random.uniform(30, 100, N_SAMPLES),
    "streak_days": np.random.randint(0, 60, N_SAMPLES),
    "topics_mastered": np.random.randint(0, 50, N_SAMPLES),
    "help_requests_per_session": np.random.uniform(0, 8, N_SAMPLES),
    "video_rewatch_rate": np.random.uniform(0, 0.8, N_SAMPLES),
    "note_taking_frequency": np.random.uniform(0, 1, N_SAMPLES),
    "peer_interaction_score": np.random.uniform(0, 1, N_SAMPLES),
    "concept_graph_density": np.random.uniform(0.05, 0.8, N_SAMPLES),
    "knowledge_gap_count": np.random.randint(0, 40, N_SAMPLES),
    "youtube_watch_completion_rate": np.random.uniform(0.3, 1.0, N_SAMPLES),
    "content_diversity_score": np.random.uniform(0.1, 0.9, N_SAMPLES),
})

# Generate synthetic target
risk_logit = (
    -2.5 * (demo_data["sessions_last_7_days"] / 7)
    - 1.2 * (demo_data["avg_quiz_score"] / 100)
    + 2.1 * (demo_data["knowledge_gap_count"] / 40)
    - 1.5 * np.minimum(demo_data["streak_days"], 30) / 30
    + 1.3 * (1 - demo_data["quiz_completion_rate"])
    - 0.8 * demo_data["peer_interaction_score"]
    + 1.0
)
demo_data["dropout_risk"] = 1 / (1 + np.exp(-risk_logit))

# ─── SHAP Engine ─────────────────────────────────────────────────

from sklearn.ensemble import GradientBoostingRegressor
import shap

shap_model = GradientBoostingRegressor(random_state=42)
X_train = demo_data[FEATURES].fillna(0)
y_train = demo_data["dropout_risk"]
shap_model.fit(X_train, y_train)
shap_explainer = shap.TreeExplainer(shap_model)
logger.info("SHAP engine fitted.")

# ─── DiCE Engine ─────────────────────────────────────────────────

from sklearn.ensemble import RandomForestRegressor
import dice_ml

cf_model = RandomForestRegressor(random_state=42)
cf_model.fit(X_train, y_train)

dice_data = dice_ml.Data(
    dataframe=demo_data[FEATURES + ["dropout_risk"]].fillna(0),
    continuous_features=FEATURES,
    outcome_name="dropout_risk",
)
dice_model = dice_ml.Model(model=cf_model, backend="sklearn", model_type="regressor")
dice_engine = dice_ml.Dice(dice_data, dice_model, method="random")
logger.info("DiCE engine fitted.")

# ─── Causal Graph (DoWhy) ────────────────────────────────────────

CAUSAL_GRAPH = """
digraph {
    content_diversity_score -> quiz_completion_rate;
    sessions_last_7_days -> avg_quiz_score;
    sessions_last_7_days -> streak_days;
    avg_quiz_score -> topics_mastered;
    quiz_completion_rate -> topics_mastered;
    topics_mastered -> knowledge_gap_count;
    knowledge_gap_count -> dropout_risk;
    topics_mastered -> concept_graph_density;
    streak_days -> dropout_risk;
    sessions_last_7_days -> dropout_risk;
}
"""

# ─── Request Models ──────────────────────────────────────────────

class ShapRequest(BaseModel):
    model_id: str = "dropout-risk"
    instance: dict

class CFRequest(BaseModel):
    model_id: str = "dropout-risk"
    instance: dict
    desired_range: list = [0, 0.3]
    total_cfs: int = 3

class PredictRequest(BaseModel):
    model_id: str = "dropout-risk"
    instance: dict
    framework: str = "sklearn"

class CausalRequest(BaseModel):
    treatment: str
    outcome: str = "dropout_risk"

class WhatIfRequest(BaseModel):
    interventions: dict

# ─── Endpoints ───────────────────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "ok", "models": ["dropout-risk"], "engines": ["shap", "dice", "dowhy"]}

@app.post("/predict")
def predict(req: PredictRequest):
    inst = pd.DataFrame([req.instance]).reindex(columns=FEATURES).fillna(0)
    pred = float(shap_model.predict(inst)[0])
    return {"prediction": round(pred, 4), "confidence": round(abs(pred - 0.5) * 2, 4), "model_id": req.model_id}

@app.post("/shap/explain")
def shap_explain(req: ShapRequest):
    inst = pd.DataFrame([req.instance]).reindex(columns=FEATURES).fillna(0)
    sv = shap_explainer.shap_values(inst)
    bv = float(np.squeeze(shap_explainer.expected_value))
    impacts = {feat: round(float(val), 4) for feat, val in zip(FEATURES, sv[0])}
    sorted_impacts = dict(sorted(impacts.items(), key=lambda x: abs(x[1]), reverse=True))
    return {"base_value": bv, "shap_values": sorted_impacts, "prediction": round(bv + sum(impacts.values()), 4)}

@app.post("/counterfactual/generate")
def cf_generate(req: CFRequest):
    inst_df = pd.DataFrame([req.instance]).reindex(columns=FEATURES).fillna(0)
    try:
        res = dice_engine.generate_counterfactuals(inst_df, total_CFs=req.total_cfs, desired_range=req.desired_range)
        cfs = res.cf_examples_list[0].final_cfs_df
        if cfs is None or cfs.empty:
            return {"counterfactuals": [], "prediction": float(shap_model.predict(inst_df)[0])}
        return {"counterfactuals": cfs.to_dict(orient="records"), "prediction": float(shap_model.predict(inst_df)[0])}
    except Exception as e:
        logger.error(f"CF generation failed: {e}")
        return {"counterfactuals": [], "prediction": float(shap_model.predict(inst_df)[0]), "error": str(e)}

@app.post("/causal/effect")
def causal_effect(req: CausalRequest):
    try:
        from dowhy import CausalModel
        model = CausalModel(data=demo_data, treatment=req.treatment, outcome=req.outcome, graph=CAUSAL_GRAPH)
        est = model.identify_effect(proceed_when_unidentifiable=True)
        result = model.estimate_effect(est, method_name="backdoor.linear_regression", test_significance=True)
        return {
            "treatment": req.treatment, "outcome": req.outcome,
            "estimated_effect": round(float(np.squeeze(result.value)), 4),
            "p_value": round(float(result.test_stat_significance().get("p_value", 0.5)), 4),
            "is_significant": abs(float(np.squeeze(result.value))) > 0.05,
        }
    except Exception as e:
        logger.error(f"Causal analysis error: {e}")
        return {"treatment": req.treatment, "outcome": req.outcome, "estimated_effect": 0, "error": str(e)}

@app.post("/causal/whatif")
def causal_whatif(req: WhatIfRequest):
    impacts = {}
    for treatment, new_val in req.interventions.items():
        if treatment in demo_data.columns:
            r = causal_effect(CausalRequest(treatment=treatment))
            if "error" not in r:
                current_mean = float(demo_data[treatment].mean())
                delta = (new_val - current_mean) * r["estimated_effect"]
                impacts[treatment] = round(delta, 4)
    return {"interventions": req.interventions, "causal_impacts": impacts, "total_risk_delta": round(sum(impacts.values()), 4)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8100)
