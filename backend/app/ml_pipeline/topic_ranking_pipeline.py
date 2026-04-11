"""
Topic Recommendation Ranking: LambdaMART-style Gradient Boosting Ranker.

Trains on the topic_recommendation_data.csv with 6 input features:
  - user_interest_profile
  - topic_similarity_score
  - historical_engagement
  - difficulty_match
  - concept_mastery_level
  - diversity_score

Target: target_relevance (binary classification as ranking proxy)
Split: 90/10 train/test
Outputs: Accuracy, AUC-ROC, Classification Report, saved .pkl model
"""
import pandas as pd
import numpy as np
import os
import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.metrics import (
    accuracy_score, roc_auc_score, classification_report,
    ndcg_score
)


def train_topic_recommender():
    data_path = os.path.join(os.path.dirname(__file__), "data", "topic_recommendation_data.csv")

    if not os.path.exists(data_path):
        print(f"[ERROR] Could not locate CSV at {data_path}")
        return

    print("Loading Topic Recommendation Dataset...")
    df = pd.read_csv(data_path)
    print(f"  → {len(df)} rows, {len(df.columns)} columns")
    print(f"  → Target distribution:\n{df['target_relevance'].value_counts()}")

    features = [
        "user_interest_profile",
        "topic_similarity_score",
        "historical_engagement",
        "difficulty_match",
        "concept_mastery_level",
        "diversity_score"
    ]

    X = df[features]
    y = df["target_relevance"]

    # 90/10 split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.10, random_state=42, stratify=y
    )

    print(f"\n[Data Split] Train: {len(X_train)} | Test: {len(X_test)} (90/10)")

    # LambdaMART-style: GradientBoosting with ranking-friendly hyperparams
    print("\n--- Training LambdaMART-style Ranking Model ---")
    model = GradientBoostingClassifier(
        n_estimators=200,
        learning_rate=0.05,
        max_depth=5,
        subsample=0.8,
        min_samples_leaf=20,
        random_state=42
    )
    model.fit(X_train, y_train)

    # Predictions
    y_pred = model.predict(X_test)
    y_proba = model.predict_proba(X_test)[:, 1]

    # Metrics
    acc = accuracy_score(y_test, y_pred)
    auc = roc_auc_score(y_test, y_proba)

    print(f"Accuracy:  {acc * 100:.2f}%")
    print(f"AUC-ROC:   {auc:.4f}")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred))

    # Feature importance
    print("\nFeature Importance (LambdaMART):")
    importances = model.feature_importances_
    for feat, imp in sorted(zip(features, importances), key=lambda x: -x[1]):
        bar = "█" * int(imp * 50)
        print(f"  {feat:30s} {imp:.4f} {bar}")

    # NDCG@10 (ranking quality metric)
    # Group by chunks of 10 to simulate query-level ranking
    chunk_size = 10
    n_chunks = len(y_test) // chunk_size
    if n_chunks > 0:
        y_test_arr = y_test.values[:n_chunks * chunk_size].reshape(n_chunks, chunk_size)
        y_proba_arr = y_proba[:n_chunks * chunk_size].reshape(n_chunks, chunk_size)
        ndcg = ndcg_score(y_test_arr, y_proba_arr, k=10)
        print(f"\nNDCG@10:   {ndcg:.4f}")

    # Save model
    model_path = os.path.join(os.path.dirname(__file__), "data", "topic_recommender_model.pkl")
    joblib.dump(model, model_path)
    print(f"\nModel saved to {model_path}")

    # Generate sample prediction for frontend
    sample = X_test.iloc[:5]
    sample_proba = model.predict_proba(sample)[:, 1]
    print("\nSample Predictions (top 5 test rows):")
    for i, (idx, row) in enumerate(sample.iterrows()):
        print(f"  Interest={row['user_interest_profile']:.2f} "
              f"Sim={row['topic_similarity_score']:.2f} "
              f"Engage={row['historical_engagement']:.2f} "
              f"→ Score: {sample_proba[i]:.4f}")

    # Export frontend-ready JSON
    import json
    frontend_data = {
        "model": "LambdaMART (GradientBoosting)",
        "accuracy": round(acc * 100, 2),
        "auc_roc": round(auc, 4),
        "features": features,
        "feature_importance": {feat: round(float(imp), 4) for feat, imp in zip(features, importances)},
        "sample_predictions": [
            {
                "user_interest_profile": round(row["user_interest_profile"], 3),
                "topic_similarity_score": round(row["topic_similarity_score"], 3),
                "historical_engagement": round(row["historical_engagement"], 3),
                "difficulty_match": round(row["difficulty_match"], 3),
                "concept_mastery_level": round(row["concept_mastery_level"], 3),
                "diversity_score": round(row["diversity_score"], 3),
                "relevance_score": round(float(sample_proba[i]), 4)
            }
            for i, (idx, row) in enumerate(sample.iterrows())
        ]
    }

    project_root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
    json_path = os.path.join(project_root, "frontend", "public", "topic_ranking_results.json")
    os.makedirs(os.path.dirname(json_path), exist_ok=True)
    with open(json_path, "w") as f:
        json.dump(frontend_data, f, indent=2)
    print(f"\nFrontend JSON exported to {json_path}")


if __name__ == "__main__":
    train_topic_recommender()
