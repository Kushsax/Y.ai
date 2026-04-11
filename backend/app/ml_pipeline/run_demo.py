import pandas as pd
import numpy as np

from pipeline import FEATURE_NAMES, initialize_models, predict_risks
from schemas import StudentFeatures

def generate_synthetic_data(n_samples: int = 1000) -> pd.DataFrame:
    """Generates a synthetic dataset for testing the pipeline."""
    np.random.seed(42)
    
    # Generate random features bounding realistically
    data = {
        # Sessions
        "days_since_last_session": np.random.randint(0, 30, n_samples),
        "active_days_last_7": np.random.randint(0, 8, n_samples),
        "active_days_last_14": np.random.randint(0, 15, n_samples),
        "avg_sessions_per_week": np.random.uniform(0.5, 10.0, n_samples),
        "watch_time_last_7_days": np.random.uniform(0.0, 20.0, n_samples),
        "watch_time_trend_7d": np.random.normal(0, 2, n_samples),
        
        # Engagement
        "video_completion_rate_last_10": np.random.uniform(0.1, 1.0, n_samples),
        "skip_rate": np.random.uniform(0.0, 0.8, n_samples),
        "rewatch_ratio": np.random.uniform(0.0, 0.5, n_samples),
        
        # Performance
        "quiz_accuracy_last_5": np.random.uniform(0.2, 1.0, n_samples),
        "performance_trend_7d": np.random.normal(0, 0.1, n_samples),
        
        # Burnout
        "avg_daily_study_time": np.random.uniform(0.5, 8.0, n_samples),
        "max_session_duration": np.random.uniform(1.0, 6.0, n_samples),
        "late_night_activity_ratio": np.random.uniform(0.0, 1.0, n_samples),
        "consecutive_high_intensity_days": np.random.randint(0, 6, n_samples),
        "increase_in_retries": np.random.normal(0, 2, n_samples),
        "inactivity_after_long_sessions": np.random.uniform(0, 5, n_samples)
    }

    df = pd.DataFrame(data)

    # Induce correlations so models can learn patterns
    # Higher dropout risk if highly inactive and skipped a lot
    prob_dropout = 1 / (1 + np.exp(-(df['days_since_last_session'] * 0.15 + df['skip_rate'] * 2 - df['quiz_accuracy_last_5'] * 3)))
    
    # Higher burnout if high daily study time, late nights, high intensity
    prob_burnout = 1 / (1 + np.exp(-(df['avg_daily_study_time'] * 0.5 + df['late_night_activity_ratio'] * 3 + df['consecutive_high_intensity_days'] * 0.8 - 4)))

    # Apply binomial logic to generate binary labels (simulate class imbalance ~ 15-20%)
    df['target_dropout'] = (prob_dropout > np.percentile(prob_dropout, 85)).astype(int)
    df['target_burnout'] = (prob_burnout > np.percentile(prob_burnout, 80)).astype(int)
    
    return df

def run_demo():
    print("Generating 2,000 synthetic student records for robust training...")
    df = generate_synthetic_data(2000)
    
    print("\\nInitializing pipelines...")
    initialize_models(df)
    
    print("\\nExtracting a sample student...")
    sample_student_dict = df.iloc[0].drop(['target_dropout', 'target_burnout']).to_dict()
    
    # Pydantic validation guarantees schemas match user expectations strictly
    student = StudentFeatures(**sample_student_dict)
    
    print(f"\\nValid Student JSON payload accepted:\\n{student.model_dump_json(indent=2)}")
    
    # Query pipelines for predictions
    output = predict_risks(student)
    print(f"\\nPipeline Predictions Returned:\\n{output.model_dump_json(indent=2)}")

if __name__ == "__main__":
    run_demo()
