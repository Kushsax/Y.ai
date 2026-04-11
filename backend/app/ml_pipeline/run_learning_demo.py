import pandas as pd
import numpy as np
import json

from learning_models import initialize_regression_models, predict_learning_metrics
from schemas import RegressionFeatures

def generate_regression_data(n_samples: int = 2000) -> pd.DataFrame:
    """Generates a synthetic dataset natively matching the 15 parameters for Regression modeling."""
    np.random.seed(42)
    
    # Generate Momentum factors (continuous metrics)
    study_streak_days = np.random.randint(0, 50, n_samples)
    weekly_study_hours = np.random.uniform(0.0, 40.0, n_samples)
    growth_in_watch_time = np.random.normal(5, 10, n_samples)
    topic_progression_rate = np.random.uniform(0.0, 5.0, n_samples)
    concept_mastery_growth = np.random.normal(0, 2, n_samples)
    completion_rate = np.random.uniform(0.1, 1.0, n_samples)
    rewatch_ratio = np.random.uniform(0.0, 0.6, n_samples)
    recommendation_click_rate = np.random.uniform(0.0, 1.0, n_samples)
    
    # Generate Mastery factors
    topic_quiz_accuracy = np.random.uniform(0.0, 1.0, n_samples)
    attempts_per_topic = np.random.randint(1, 10, n_samples)
    time_spent_per_topic = np.random.uniform(5.0, 120.0, n_samples)
    error_rate = np.random.uniform(0.0, 1.0, n_samples)
    concept_revisit_count = np.random.randint(0, 20, n_samples)
    difficulty_level_of_content = np.random.uniform(1.0, 10.0, n_samples)
    improvement_trend = np.random.normal(0, 1, n_samples)

    data = {
        "study_streak_days": study_streak_days,
        "weekly_study_hours": weekly_study_hours,
        "growth_in_watch_time": growth_in_watch_time,
        "topic_progression_rate": topic_progression_rate,
        "concept_mastery_growth": concept_mastery_growth,
        "completion_rate": completion_rate,
        "rewatch_ratio": rewatch_ratio,
        "recommendation_click_rate": recommendation_click_rate,
        
        "topic_quiz_accuracy": topic_quiz_accuracy,
        "attempts_per_topic": attempts_per_topic,
        "time_spent_per_topic": time_spent_per_topic,
        "error_rate": error_rate,
        "concept_revisit_count": concept_revisit_count,
        "difficulty_level_of_content": difficulty_level_of_content,
        "improvement_trend": improvement_trend
    }

    df = pd.DataFrame(data)

    # 1. Target Momentum: Truly Continuous score based on growth & streaks.
    df['target_momentum'] = (
        study_streak_days * 0.5 +
        weekly_study_hours * 2.0 +
        growth_in_watch_time +
        topic_progression_rate * 5.0 +
        np.random.normal(0, 5, n_samples) # Add some noise
    )

    # 2. Target Mastery: Probability of passing mastering exam (Classification bound [0, 1])
    prob_mastery = 1 / (1 + np.exp(-(
        topic_quiz_accuracy * 4.0 -
        error_rate * 3.0 +
        improvement_trend * 1.5 -
        (difficulty_level_of_content - 5) * 0.5
    )))
    # Introduce label imbalance: Hard to achieve mastery
    df['target_mastery'] = (prob_mastery > np.percentile(prob_mastery, 70)).astype(int)
    
    return df

def run_regression_demo():
    print("Generating 2,000 synthetic regression student logs...")
    df = generate_regression_data(2000)
    
    print("\\nInitializing Regression & Mastery Pipelines...")
    initialize_regression_models(df)
    
    print("\\nExtracting a sample payload...")
    sample_feature_dict = df.iloc[0].drop(['target_momentum', 'target_mastery']).to_dict()
    
    # Pydantic schema validation natively runs here
    payload = RegressionFeatures(**sample_feature_dict)
    
    print(f"\\nValid Student JSON payload successfully accepted:\\n{payload.model_dump_json(indent=2)}")
    
    output = predict_learning_metrics(payload)
    print(f"\\nPipeline Predictions Returned:\\n{output.model_dump_json(indent=2)}")

if __name__ == "__main__":
    run_regression_demo()
