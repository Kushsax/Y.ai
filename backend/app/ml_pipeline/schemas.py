from pydantic import BaseModel, Field

class StudentFeatures(BaseModel):
    # --- Session Features ---
    days_since_last_session: int = Field(..., ge=0)
    active_days_last_7: int = Field(..., ge=0, le=7)
    active_days_last_14: int = Field(..., ge=0, le=14)
    avg_sessions_per_week: float = Field(..., ge=0.0)
    watch_time_last_7_days: float = Field(..., ge=0.0)
    watch_time_trend_7d: float = Field(...)

    # --- Engagement Features ---
    video_completion_rate_last_10: float = Field(..., ge=0.0, le=1.0)
    skip_rate: float = Field(..., ge=0.0, le=1.0)
    rewatch_ratio: float = Field(..., ge=0.0)

    # --- Performance Features ---
    quiz_accuracy_last_5: float = Field(..., ge=0.0, le=1.0)
    performance_trend_7d: float = Field(...)

    # --- Burnout Features ---
    avg_daily_study_time: float = Field(..., ge=0.0)
    max_session_duration: float = Field(..., ge=0.0)
    late_night_activity_ratio: float = Field(..., ge=0.0, le=1.0)
    consecutive_high_intensity_days: int = Field(..., ge=0)
    increase_in_retries: float = Field(...)
    inactivity_after_long_sessions: float = Field(..., ge=0.0)

class PredictionOutput(BaseModel):
    dropout_probability: float
    burnout_probability: float

class RegressionFeatures(BaseModel):
    # --- Momentum Features ---
    study_streak_days: int = Field(..., ge=0)
    weekly_study_hours: float = Field(..., ge=0.0)
    growth_in_watch_time: float = Field(...)
    topic_progression_rate: float = Field(..., ge=0.0)
    concept_mastery_growth: float = Field(...)
    completion_rate: float = Field(..., ge=0.0, le=1.0)
    rewatch_ratio: float = Field(..., ge=0.0)
    recommendation_click_rate: float = Field(..., ge=0.0, le=1.0)

    # --- Knowledge Mastery Features ---
    topic_quiz_accuracy: float = Field(..., ge=0.0, le=1.0)
    attempts_per_topic: int = Field(..., ge=0)
    time_spent_per_topic: float = Field(..., ge=0.0)
    error_rate: float = Field(..., ge=0.0, le=1.0)
    concept_revisit_count: int = Field(..., ge=0)
    difficulty_level_of_content: float = Field(..., ge=0.0, le=10.0)
    improvement_trend: float = Field(...)

class RegressionOutput(BaseModel):
    momentum_score: float
    mastery_probability: float
