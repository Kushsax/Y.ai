import numpy as np
import pandas as pd

np.random.seed(42)

def generate_topic_recommendation_dataset(n_samples=20000, outlier_ratio=0.08, save_path="topic_recommendation_data.csv"):
    """
    Generates a synthetic dataset for topic recommendation ranking
    with realistic feature relationships and controlled outliers,
    and saves it as a CSV file.
    """

    # -----------------------------
    # 1. Latent variable (core signal)
    # -----------------------------
    latent_interest = np.random.normal(0, 1, n_samples)

    # -----------------------------
    # 2. Feature generation
    # -----------------------------
    user_interest_profile = np.clip(
        latent_interest * 0.6 + np.random.normal(0, 0.3, n_samples),
        -1, 1
    )

    topic_similarity_score = np.clip(
        latent_interest * 0.5 + np.random.normal(0, 0.4, n_samples),
        -1, 1
    )

    historical_engagement = np.clip(
        latent_interest * 0.4 + np.random.normal(0, 0.5, n_samples),
        -1, 1
    )

    difficulty_match = np.clip(
        -np.abs(latent_interest) + np.random.normal(0, 0.3, n_samples),
        -1, 1
    )

    concept_mastery_level = np.clip(
        latent_interest * 0.3 + np.random.normal(0, 0.5, n_samples),
        -1, 1
    )

    diversity_score = np.random.uniform(0, 1, n_samples)

    # -----------------------------
    # 3. Target generation
    # -----------------------------
    relevance_score = (
        0.35 * user_interest_profile +
        0.25 * topic_similarity_score +
        0.20 * historical_engagement +
        0.10 * difficulty_match +
        0.05 * concept_mastery_level +
        0.05 * diversity_score
    )

    probability = 1 / (1 + np.exp(-3 * relevance_score))
    target = (probability > np.percentile(probability, 60)).astype(int)

    # -----------------------------
    # 4. Inject outliers
    # -----------------------------
    n_outliers = int(n_samples * outlier_ratio)
    outlier_idx = np.random.choice(n_samples, n_outliers, replace=False)

    target[outlier_idx] = 1 - target[outlier_idx]

    user_interest_profile[outlier_idx] += np.random.normal(0, 1, n_outliers)
    topic_similarity_score[outlier_idx] += np.random.normal(0, 1, n_outliers)

    user_interest_profile = np.clip(user_interest_profile, -1, 1)
    topic_similarity_score = np.clip(topic_similarity_score, -1, 1)

    # -----------------------------
    # 5. Create DataFrame
    # -----------------------------
    df = pd.DataFrame({
        "user_interest_profile": user_interest_profile,
        "topic_similarity_score": topic_similarity_score,
        "historical_engagement": historical_engagement,
        "difficulty_match": difficulty_match,
        "concept_mastery_level": concept_mastery_level,
        "diversity_score": diversity_score,
        "target_relevance": target
    })

    # -----------------------------
    # 6. Save CSV
    # -----------------------------
    df.to_csv(save_path, index=False)
    print(f"✅ Dataset saved to: {save_path}")

    return df


# -----------------------------
# Run generator
# -----------------------------
if __name__ == "__main__":
    df = generate_topic_recommendation_dataset(
        n_samples=20000,
        outlier_ratio=0.08,
        save_path="topic_recommendation_data.csv"
    )

    print(df.head())
    print("\nTarget distribution:\n", df["target_relevance"].value_counts(normalize=True))