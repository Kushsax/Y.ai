import pandas as pd
import numpy as np
import os
import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.metrics import accuracy_score, roc_auc_score, classification_report

def train_synthetic_models():
    data_path = os.path.join(os.path.dirname(__file__), "data", "synthetic_learning_behavior_with_outliers.csv")
    
    if not os.path.exists(data_path):
        print(f"[ERROR] Could not locate CSV at {data_path}.")
        return

    print("Loading Synthetic Dataset...")
    df = pd.read_csv(data_path)

    # 1. Synthesize target thresholds natively from the feature interactions since the target columns weren't exported in gen1.py
    
    # Dropout Rule: Low engagement / high skip / low accuracy strongly predicts dropout
    prob_dropout = 1 / (1 + np.exp(-(
        df['skip_rate'] * 4.0 + 
        df['days_since_last_session'] * 0.3 - 
        df['video_completion_rate_last_10'] * 3.0 - 
        df['quiz_accuracy_last_5'] * 3.0
    )))
    # Top 20% most at-risk drop out
    df['target_dropout'] = (prob_dropout > np.percentile(prob_dropout, 80)).astype(int)

    # Burnout Rule: High fatigue / high intensity / retries / accuracy drop rate strongly predicts burnout
    prob_burnout = 1 / (1 + np.exp(-(
        df['consecutive_high_intensity_days'] * 0.4 +
        df['late_night_activity_ratio'] * 3.0 +
        df['accuracy_drop_rate'] * 3.0 +
        df['inactivity_after_long_sessions'] * 2.0 -
        2.0
    )))
    # Top 20% most at-risk burn out
    df['target_burnout'] = (prob_burnout > np.percentile(prob_burnout, 80)).astype(int)

    print(f"Synthesized Targets -> Dropouts: {df['target_dropout'].sum()}, Burnouts: {df['target_burnout'].sum()}")
    
    # Define features (all original columns before we added targets)
    features = [c for c in df.columns if c not in ['target_dropout', 'target_burnout']]
    
    X = df[features]
    y_drop = df['target_dropout']
    y_burn = df['target_burnout']

    # 2. Split exactly 90/10 as requested
    X_train_d, X_test_d, yd_train, yd_test = train_test_split(X, y_drop, test_size=0.10, random_state=42, stratify=y_drop)
    X_train_b, X_test_b, yb_train, yb_test = train_test_split(X, y_burn, test_size=0.10, random_state=42, stratify=y_burn)

    print(f"\\n[Data Split] Train: {len(X_train_d)} rows | Test: {len(X_test_d)} rows (Exactly 90/10 Split)")

    # 3. Train the Dropout Gradient Boosting Classifier
    print("\\n--- Training Synthetic Dropout Risk Model ---")
    gb_drop = GradientBoostingClassifier(n_estimators=100, learning_rate=0.1, random_state=42)
    gb_drop.fit(X_train_d, yd_train)
    
    yd_pred = gb_drop.predict(X_test_d)
    yd_proba = gb_drop.predict_proba(X_test_d)[:, 1]
    
    print(f"Dropout Model Accuracy:  {accuracy_score(yd_test, yd_pred) * 100:.2f}%")
    print(f"Dropout Model AUC-ROC:   {roc_auc_score(yd_test, yd_proba):.4f}")
    
    # 4. Train the Burnout Gradient Boosting Classifier
    print("\\n--- Training Synthetic Burnout Tracking Model ---")
    gb_burn = GradientBoostingClassifier(n_estimators=100, learning_rate=0.1, random_state=42)
    gb_burn.fit(X_train_b, yb_train)
    
    yb_pred = gb_burn.predict(X_test_b)
    yb_proba = gb_burn.predict_proba(X_test_b)[:, 1]
    
    print(f"Burnout Model Accuracy:  {accuracy_score(yb_test, yb_pred) * 100:.2f}%")
    print(f"Burnout Model AUC-ROC:   {roc_auc_score(yb_test, yb_proba):.4f}")
    
    # 5. Save the tuned models explicitly
    joblib.dump(gb_drop, os.path.join(os.path.dirname(__file__), "synthetic_dropout_model.pkl"))
    joblib.dump(gb_burn, os.path.join(os.path.dirname(__file__), "synthetic_burnout_model.pkl"))
    print("\\nSynthetic-specific models generated, evaluated, and cached natively to disk!")

if __name__ == "__main__":
    train_synthetic_models()
