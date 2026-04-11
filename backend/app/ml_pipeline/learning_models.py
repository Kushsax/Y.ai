import pandas as pd
import numpy as np
import os
import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import GradientBoostingRegressor, GradientBoostingClassifier
from sklearn.metrics import mean_squared_error, brier_score_loss

try:
    from .schemas import RegressionFeatures, RegressionOutput
except ImportError:
    from schemas import RegressionFeatures, RegressionOutput

_momentum_model = None
_mastery_model = None

# Defining explicit feature orders for the Regressor arrays
MOMENTUM_FEATURES = [
    "study_streak_days", "weekly_study_hours", "growth_in_watch_time",
    "topic_progression_rate", "concept_mastery_growth", "completion_rate",
    "rewatch_ratio", "recommendation_click_rate"
]

MASTERY_FEATURES = [
    "topic_quiz_accuracy", "attempts_per_topic", "time_spent_per_topic",
    "error_rate", "concept_revisit_count", "difficulty_level_of_content",
    "improvement_trend"
]

def train_momentum_pipeline(X: pd.DataFrame, y: pd.Series, model_path: str):
    """Trains a Regressor to predict continuous momentum bounded heavily by temporal factors."""
    if os.path.exists(model_path):
        print(f"\\n--- Pickled Momentum model found. Loading from {model_path} ---")
        return joblib.load(model_path)

    print(f"\\n--- Training Momentum Regressor Pipeline ---")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    gbr = GradientBoostingRegressor(n_estimators=150, learning_rate=0.05, random_state=42)
    gbr.fit(X_train, y_train)

    y_pred = gbr.predict(X_test)
    rmse = np.sqrt(mean_squared_error(y_test, y_pred))
    print(f"[Primary] Momentum Gradient Boosting -> RMSE: {rmse:.4f}")

    joblib.dump(gbr, model_path)
    return gbr

def train_mastery_pipeline(X: pd.DataFrame, y: pd.Series, model_path: str):
    """Trains a Classifier predicting the exact probability [0, 1] of achieving Knowledge Mastery."""
    if os.path.exists(model_path):
        print(f"\\n--- Pickled Mastery model found. Loading from {model_path} ---")
        return joblib.load(model_path)

    print(f"\\n--- Training Mastery Probability Pipeline ---")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    gbc = GradientBoostingClassifier(n_estimators=150, learning_rate=0.05, random_state=42)
    gbc.fit(X_train, y_train)

    y_pred_proba = gbc.predict_proba(X_test)[:, 1]
    brier = brier_score_loss(y_test, y_pred_proba)
    print(f"[Fallback] Mastery Gradient Boosting -> Brier Score Loss: {brier:.4f}")

    joblib.dump(gbc, model_path)
    return gbc

def initialize_regression_models(df: pd.DataFrame):
    """Entry point to hydrate both continuous / probabilistic models natively in RAM."""
    global _momentum_model, _mastery_model

    momentum_path = os.path.join(os.path.dirname(__file__), "momentum_model.pkl")
    mastery_path = os.path.join(os.path.dirname(__file__), "mastery_model.pkl")

    # Extract target values
    y_momentum = df['target_momentum']
    y_mastery = df['target_mastery']
    
    _momentum_model = train_momentum_pipeline(df[MOMENTUM_FEATURES], y_momentum, momentum_path)
    _mastery_model = train_mastery_pipeline(df[MASTERY_FEATURES], y_mastery, mastery_path)

def predict_learning_metrics(data: RegressionFeatures) -> RegressionOutput:
    if _momentum_model is None or _mastery_model is None:
        raise ValueError("Regression Pipelines have not been trained/initialized.")

    # Slice out precisely the feature orders expected by sklearn array formats
    mom_vector = pd.DataFrame([{col: getattr(data, col) for col in MOMENTUM_FEATURES}])
    mas_vector = pd.DataFrame([{col: getattr(data, col) for col in MASTERY_FEATURES}])

    momentum_score = float(_momentum_model.predict(mom_vector)[0])
    mastery_prob = float(_mastery_model.predict_proba(mas_vector)[0][1])

    return RegressionOutput(
        momentum_score=momentum_score,
        mastery_probability=mastery_prob
    )
