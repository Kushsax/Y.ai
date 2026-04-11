import numpy as np
import pandas as pd

np.random.seed(42)
N = 10000

# -----------------------------
# LATENT VARIABLES
# -----------------------------
engagement = np.clip(np.random.normal(0.6, 0.2, N), 0, 1)
consistency = np.clip(np.random.normal(0.5, 0.25, N), 0, 1)
fatigue = np.clip(np.random.normal(0.4, 0.25, N), 0, 1)

# -----------------------------
# BASE FEATURE GENERATION
# -----------------------------
days_since_last_session = np.clip((1 - engagement) * 10 + np.random.normal(0, 1, N), 0, 14)
active_days_last_7 = np.clip(engagement * 7 + consistency * 2 + np.random.normal(0, 1, N), 0, 7)
active_days_last_14 = np.clip(active_days_last_7 * 2 + np.random.normal(0, 2, N), 0, 14)
avg_sessions_per_week = np.clip(engagement * 10 + np.random.normal(0, 2, N), 0, 14)
watch_time_last_7_days = np.clip(engagement * 500 + np.random.normal(0, 50, N), 50, 800)
watch_time_trend_7d = np.clip((engagement - fatigue) * 100 + np.random.normal(0, 10, N), -100, 100)
video_completion_rate_last_10 = np.clip(engagement - fatigue * 0.3 + np.random.normal(0, 0.05, N), 0, 1)
skip_rate = np.clip((1 - engagement) + fatigue * 0.2 + np.random.normal(0, 0.05, N), 0, 1)
rewatch_ratio = np.clip(engagement * 0.5 + np.random.normal(0, 0.1, N), 0, 1)
quiz_accuracy_last_5 = np.clip(engagement - fatigue * 0.4 + np.random.normal(0, 0.05, N), 0, 1)
performance_trend_7d = np.clip((engagement - fatigue) * 50 + np.random.normal(0, 5, N), -50, 50)

avg_daily_study_time = np.clip(engagement * 120 + fatigue * 60 + np.random.normal(0, 10, N), 10, 240)
max_session_duration = np.clip(avg_daily_study_time * (1 + fatigue) + np.random.normal(0, 15, N), 20, 300)
late_night_activity_ratio = np.clip(fatigue * 0.7 + np.random.normal(0, 0.1, N), 0, 1)
consecutive_high_intensity_days = np.clip(fatigue * 10 + np.random.normal(0, 2, N), 0, 14)
accuracy_drop_rate = np.clip(fatigue * 0.6 + np.random.normal(0, 0.05, N), 0, 1)
increase_in_retries = np.clip(fatigue * 5 + np.random.normal(0, 1, N), 0, 10)
session_length_trend = np.clip((fatigue - engagement) * 50 + np.random.normal(0, 5, N), -50, 50)
inactivity_after_long_sessions = np.clip(fatigue * 0.8 + np.random.normal(0, 0.1, N), 0, 1)

# -----------------------------
# INTRODUCE STRUCTURED OUTLIERS
# -----------------------------

outlier_ratio = 0.08  # ~8% outliers
num_outliers = int(N * outlier_ratio)

# Evenly spaced indices
outlier_indices = np.linspace(0, N - 1, num_outliers, dtype=int)

for idx in outlier_indices:
    # randomly choose an outlier pattern
    pattern = np.random.choice(["low_engagement", "high_fatigue", "contradictory"])

    if pattern == "low_engagement":
        active_days_last_7[idx] *= 0.1
        watch_time_last_7_days[idx] *= 0.2
        video_completion_rate_last_10[idx] *= 0.2
        skip_rate[idx] = min(skip_rate[idx] * 2, 1)

    elif pattern == "high_fatigue":
        avg_daily_study_time[idx] *= 1.5
        late_night_activity_ratio[idx] = min(late_night_activity_ratio[idx] * 1.8, 1)
        accuracy_drop_rate[idx] = min(accuracy_drop_rate[idx] * 2, 1)

    elif pattern == "contradictory":
        watch_time_last_7_days[idx] *= 1.5
        quiz_accuracy_last_5[idx] *= 0.3
        skip_rate[idx] = min(skip_rate[idx] * 1.5, 1)

# -----------------------------
# CREATE DATAFRAME
# -----------------------------
df = pd.DataFrame({
    "days_since_last_session": days_since_last_session,
    "active_days_last_7": active_days_last_7,
    "active_days_last_14": active_days_last_14,
    "avg_sessions_per_week": avg_sessions_per_week,
    "watch_time_last_7_days": watch_time_last_7_days,
    "watch_time_trend_7d": watch_time_trend_7d,
    "video_completion_rate_last_10": video_completion_rate_last_10,
    "skip_rate": skip_rate,
    "rewatch_ratio": rewatch_ratio,
    "quiz_accuracy_last_5": quiz_accuracy_last_5,
    "performance_trend_7d": performance_trend_7d,
    "avg_daily_study_time": avg_daily_study_time,
    "max_session_duration": max_session_duration,
    "late_night_activity_ratio": late_night_activity_ratio,
    "consecutive_high_intensity_days": consecutive_high_intensity_days,
    "accuracy_drop_rate": accuracy_drop_rate,
    "increase_in_retries": increase_in_retries,
    "session_length_trend": session_length_trend,
    "inactivity_after_long_sessions": inactivity_after_long_sessions
})

# -----------------------------
# CHECKS
# -----------------------------
print("Outlier rows added:", len(outlier_indices))
print("Variance check:\n", df.var())
print("Correlation sanity check:\n",
      df[["watch_time_last_7_days", "video_completion_rate_last_10", "skip_rate"]].corr())

df.to_csv("synthetic_learning_behavior_with_outliers.csv", index=False)
print("Dataset saved.")