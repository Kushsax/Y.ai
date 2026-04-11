import pandas as pd
import numpy as np
from dowhy import CausalModel
import logging

logger = logging.getLogger(__name__)

# Predefined DAG for the LearnOS learning simulation
# This DAG assumes: 
#   content_diversity -> study_consistency
#   study_consistency -> topics_mastered
#   topics_mastered -> knowledge_gap_count (more mastery = fewer gaps)
#   All -> dropout_risk
CAUSAL_GRAPH = """
digraph {
    content_diversity_score;
    study_consistency_score;
    topics_mastered;
    knowledge_gap_count;
    educational_videos_watched;
    dropout_risk;
    
    content_diversity_score -> study_consistency_score;
    educational_videos_watched -> topics_mastered;
    study_consistency_score -> topics_mastered;
    topics_mastered -> knowledge_gap_count;
    
    study_consistency_score -> dropout_risk;
    knowledge_gap_count -> dropout_risk;
    topics_mastered -> dropout_risk;
}
"""

def analyze_causal_effect(df: pd.DataFrame, treatment: str, outcome: str = "dropout_risk") -> dict:
    """
    Use DoWhy to identify and estimate the causal effect of a treatment 
    on the outcome using the predefined learning DAG.
    """
    try:
        model = CausalModel(
            data=df,
            treatment=treatment,
            outcome=outcome,
            graph=CAUSAL_GRAPH
        )
        
        identified_estimand = model.identify_effect(proceed_when_unidentifiable=True)
        estimate = model.estimate_effect(
            identified_estimand,
            method_name="backdoor.linear_regression",
            test_significance=True
        )
        
        return {
            "treatment": treatment,
            "outcome": outcome,
            "estimated_effect": float(estimate.value),
            "p_value": float(estimate.test_stat_significance()["p_value"]) if hasattr(estimate, "test_stat_significance") else None,
            "is_significant": True if estimate.value > 0.05 or estimate.value < -0.05 else False
        }
    except Exception as e:
        logger.error(f"Causal analysis failed: {e}")
        return {"error": str(e)}

def get_whatif_causal_impact(df: pd.DataFrame, interventions: dict) -> dict:
    """
    Simulates the impact of multiple interventions on the dropout_risk.
    Normally DoWhy's `do()` operator would be used here.
    """
    # For a linear model and simplified API, we estimate effects for each key in interventions.
    results = {}
    for treatment, new_val in interventions.items():
        if treatment in df.columns:
            effect = analyze_causal_effect(df, treatment)
            if "error" not in effect:
                # Delta = (new_val - mean_val) * causal_effect
                current_mean = df[treatment].mean()
                delta_risk = (new_val - current_mean) * effect["estimated_effect"]
                results[treatment] = float(delta_risk)
    
    total_delta = sum(results.values())
    return {
        "interventions": interventions,
        "causal_impacts": results,
        "total_risk_delta": float(total_delta)
    }
