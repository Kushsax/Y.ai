import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score, average_precision_score
from sklearn.utils.class_weight import compute_sample_weight
from typing import Tuple, Dict
import joblib
import os

try:
    from .schemas import StudentFeatures, PredictionOutput
except ImportError:
    from schemas import StudentFeatures, PredictionOutput

# Global variables to hold models in memory
_dropout_model = None
_burnout_model = None

# We can define the feature ordering explicitly
FEATURE_NAMES = [
    "days_since_last_session", "active_days_last_7", "active_days_last_14", 
    "avg_sessions_per_week", "watch_time_last_7_days", "watch_time_trend_7d",
    "video_completion_rate_last_10", "skip_rate", "rewatch_ratio",
    "quiz_accuracy_last_5", "performance_trend_7d",
    "avg_daily_study_time", "max_session_duration", "late_night_activity_ratio",
    "consecutive_high_intensity_days", "increase_in_retries", "inactivity_after_long_sessions"
]

def train_evaluation_pipeline(X: pd.DataFrame, y: pd.Series, target_name: str, model_path: str) -> GradientBoostingClassifier:
    """Trains Gradient Boosting and Baseline Logistic Regression models, tracks metrics, and handles class imbalance."""
    if os.path.exists(model_path):
        print(f"\\n--- Pickled {target_name} model found. Loading from {model_path} ---")
        return joblib.load(model_path)
    
    print(f"\\n--- Training {target_name} Pipeline ---")

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    # Baseline: Logistic Regression
    lr = LogisticRegression(class_weight='balanced', max_iter=1000)
    lr.fit(X_train, y_train)
    y_pred_proba_lr = lr.predict_proba(X_test)[:, 1]
    
    lr_auc = roc_auc_score(y_test, y_pred_proba_lr)
    lr_pr = average_precision_score(y_test, y_pred_proba_lr)
    print(f"[Baseline] Logistic Regression -> AUC-ROC: {lr_auc:.4f} | Precision-Recall: {lr_pr:.4f}")

    # Primary: Gradient Boosting
    # Calculate sample weights for balancing
    sample_weights = compute_sample_weight(class_weight='balanced', y=y_train)
    gb = GradientBoostingClassifier(n_estimators=100, random_state=42)
    gb.fit(X_train, y_train, sample_weight=sample_weights)

    y_pred_proba_gb = gb.predict_proba(X_test)[:, 1]
    gb_auc = roc_auc_score(y_test, y_pred_proba_gb)
    gb_pr = average_precision_score(y_test, y_pred_proba_gb)
    print(f"[Primary] Gradient Boosting -> AUC-ROC: {gb_auc:.4f} | Precision-Recall: {gb_pr:.4f}")
    
    print(f"Saving newly trained model to {model_path}...")
    joblib.dump(gb, model_path)
    
    return gb

def initialize_models(df: pd.DataFrame):
    """Initializes models with passed DataFrame."""
    global _dropout_model, _burnout_model
    
    # Ensure targets are extracted
    y_dropout = df['target_dropout']
    y_burnout = df['target_burnout']
    X = df[FEATURE_NAMES]

    dropout_path = os.path.join(os.path.dirname(__file__), "dropout_model.pkl")
    burnout_path = os.path.join(os.path.dirname(__file__), "burnout_model.pkl")

    _dropout_model = train_evaluation_pipeline(X, y_dropout, "Dropout Risk", dropout_path)
    _burnout_model = train_evaluation_pipeline(X, y_burnout, "Burnout Risk", burnout_path)

def predict_risks(student_data: StudentFeatures) -> PredictionOutput:
    """Extracts features explicitly and queries both loaded ML pipelines."""
    if _dropout_model is None or _burnout_model is None:
        raise ValueError("ML Pipelines have not been trained/initialized.")
    
    # Map Pydantic model to raw feature vector
    input_vector = pd.DataFrame([{col: getattr(student_data, col) for col in FEATURE_NAMES}])
    
    res_dropout = _dropout_model.predict_proba(input_vector)[0][1]
    res_burnout = _burnout_model.predict_proba(input_vector)[0][1]
    
    return PredictionOutput(
        dropout_probability=float(res_dropout),
        burnout_probability=float(res_burnout)
    )
