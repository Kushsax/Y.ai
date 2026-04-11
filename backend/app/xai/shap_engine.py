import pandas as pd
import numpy as np
import shap
from sklearn.ensemble import GradientBoostingRegressor
import logging

logger = logging.getLogger(__name__)

class SHAPEngine:
    def __init__(self):
        self.model = GradientBoostingRegressor(random_state=42)
        self.explainer = None
        self.features = []

    def fit(self, df: pd.DataFrame, target_col: str = "dropout_risk"):
        """Fits the GBT model and initializes the TreeExplainer."""
        if df.empty or target_col not in df.columns:
            raise ValueError("Invalid dataframe or target column missing.")
            
        self.features = [c for c in df.columns if c != target_col and pd.api.types.is_numeric_dtype(df[c])]
        X = df[self.features].fillna(0)
        y = df[target_col].fillna(0)
        
        self.model.fit(X, y)
        self.explainer = shap.TreeExplainer(self.model)
        logger.info("SHAP Engine fitted successfully.")

    def explain_instance(self, instance: dict) -> dict:
        """Returns the SHAP values for a single learner instance."""
        if not self.explainer:
            return {"error": "Model not fitted."}
            
        # Format instance to match feature order
        X_inst = pd.DataFrame([instance]).reindex(columns=self.features).fillna(0)
        
        shap_values = self.explainer.shap_values(X_inst)
        base_value = self.explainer.expected_value
        
        # Build dictionary
        impacts = {feat: float(val) for feat, val in zip(self.features, shap_values[0])}
        
        # Sort by absolute magnitude
        sorted_impacts = dict(sorted(impacts.items(), key=lambda item: abs(item[1]), reverse=True))
        
        return {
            "base_value": float(base_value),
            "shap_values": sorted_impacts,
            "prediction": float(base_value + sum(impacts.values()))
        }
