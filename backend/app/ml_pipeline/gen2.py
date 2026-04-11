import numpy as np
import pandas as pd
import os

np.random.seed(42)
N = 10000

# -----------------------------
# LATENT VARIABLES
# -----------------------------
engagement = np.clip(np.random.normal(0.6, 0.2, N), 0, 1)
consistency = np.clip(np.random.normal(0.5, 0.25, N), 0, 1)
curiosity = np.clip(np.random.normal(0.5, 0.25, N), 0, 1)

# -----------------------------
# FEATURE GENERATION
# -----------------------------
study_streak_days = np.clip(consistency * 25 + np.random.normal(0, 3, N), 0, 60)

weekly_study_hours = np.clip(
    engagement * 18 + consistency * 8 + np.random.normal(0, 3, N),
    0, 40
)

growth_in_watch_time = np.clip(
    (engagement - 0.3) * 80 + np.random.normal(0, 15, N),
    -100, 150
)

topic_progression_rate = np.clip(
    engagement * 0.75 + np.random.normal(0, 0.07, N),
    0, 1
)

concept_mastery_growth = np.clip(
    engagement * 0.65 + consistency * 0.2 + np.random.normal(0, 0.07, N),
    0, 1
)

completion_rate = np.clip(
    engagement - 0.25 * (1 - consistency) + np.random.normal(0, 0.07, N),
    0, 1
)

rewatch_ratio = np.clip(
    (1 - engagement) * 0.5 + curiosity * 0.3 + np.random.normal(0, 0.07, N),
    0, 1
)

recommendation_click_rate = np.clip(
    curiosity * 0.7 + engagement * 0.3 + np.random.normal(0, 0.07, N),
    0, 1
)

# -----------------------------
# MOMENTUM SCORE (CONTROLLED SIGNAL)
# -----------------------------
base_score = (
    0.20 * (study_streak_days / 60) +
    0.18 * (weekly_study_hours / 40) +
    0.14 * topic_progression_rate +
    0.14 * concept_mastery_growth +
    0.10 * completion_rate +
    0.10 * recommendation_click_rate -
    0.08 * rewatch_ratio
)

# -----------------------------
# HETEROSCEDASTIC NOISE
# (More noise in mid users, less in extremes)
# -----------------------------
noise_scale = 0.02 + 0.05 * (1 - np.abs(base_score - 0.5) * 2)
noise = np.random.normal(0, noise_scale)

momentum_score = base_score + noise

# -----------------------------
# LABEL NOISE (CRUCIAL FOR GENERALIZATION)
# -----------------------------
label_noise_idx = np.random.choice(N, int(0.05 * N), replace=False)
momentum_score[label_noise_idx] += np.random.normal(0, 0.1, len(label_noise_idx))

momentum_score = np.clip(momentum_score, 0, 1)

# -----------------------------
# STRUCTURED OUTLIERS (~6%)
# -----------------------------
num_outliers = int(0.06 * N)
indices = np.linspace(0, N - 1, num_outliers, dtype=int)

for i in indices:
    pattern = np.random.choice(["overachiever", "confused", "burnout"])

    if pattern == "overachiever":
        study_streak_days[i] *= 1.4
        weekly_study_hours[i] *= 1.3
        momentum_score[i] *= 0.9

    elif pattern == "confused":
        rewatch_ratio[i] = min(rewatch_ratio[i] * 2, 1)
        completion_rate[i] *= 0.5
        momentum_score[i] *= 0.65

    elif pattern == "burnout":
        weekly_study_hours[i] *= 1.5
        completion_rate[i] *= 0.6
        momentum_score[i] *= 0.75

# -----------------------------
# DATAFRAME
# -----------------------------
df = pd.DataFrame({
    "study_streak_days": study_streak_days,
    "weekly_study_hours": weekly_study_hours,
    "growth_in_watch_time": growth_in_watch_time,
    "topic_progression_rate": topic_progression_rate,
    "concept_mastery_growth": concept_mastery_growth,
    "completion_rate": completion_rate,
    "rewatch_ratio": rewatch_ratio,
    "recommendation_click_rate": recommendation_click_rate,
    "momentum_score": momentum_score
})

# -----------------------------
# VALIDATION CHECKS
# -----------------------------
print("\n📊 VALIDATION")

print("\nRanges:")
print(df.describe())

print("\nCorrelation with target:")
print(df.corr()["momentum_score"].sort_values(ascending=False))

print("\nNoise sanity (should NOT be too high or low):")
print("Target variance:", df["momentum_score"].var())

# Key expected correlations
print("\nExpected relationships:")
print("Completion ↑ vs Momentum:",
      df["completion_rate"].corr(df["momentum_score"]))
print("Rewatch ↑ vs Momentum:",
      df["rewatch_ratio"].corr(df["momentum_score"]))

# -----------------------------
# SAVE
# -----------------------------
os.makedirs("data", exist_ok=True)
df.to_csv("data/momentum_dataset_balanced.csv", index=False)

print("\n✅ Balanced dataset saved (overfit-safe)")