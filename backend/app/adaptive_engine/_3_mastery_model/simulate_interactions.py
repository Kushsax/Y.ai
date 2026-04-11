"""
Module 3a: Simulate realistic user interaction sequences.

Generates synthetic but behaviorally-coherent interaction histories
mapped to the real 904 clustered videos with their actual topic IDs
and computed difficulty scores.
"""
import numpy as np
import pandas as pd
import pickle
import sys, os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from adaptive_engine.config import (
    CLUSTERED_TOPICS_CSV, DIFFICULTY_SCORES_CSV, NODE_EMBEDDINGS_PKL,
    USER_INTERACTIONS_CSV, VIDEO_ID_MAP_PKL, TOPIC_ID_MAP_PKL,
    NUM_SIMULATED_USERS, MAX_INTERACTIONS_PER_USER,
    MIN_INTERACTIONS_PER_USER, RANDOM_SEED, N2V_DIMENSIONS
)


def simulate_interactions():
    """Generate realistic user interaction sequences."""
    print("[Module 3] Simulating user interaction sequences...")
    np.random.seed(RANDOM_SEED)

    # Load video metadata
    df = pd.read_csv(CLUSTERED_TOPICS_CSV)
    df = df[df["topic"] != -1].reset_index(drop=True)

    # Load difficulty scores
    diff_df = pd.read_csv(DIFFICULTY_SCORES_CSV)
    difficulties = diff_df["difficulty_score"].values

    # Load node embeddings for topic representations
    with open(NODE_EMBEDDINGS_PKL, "rb") as f:
        node_embeddings = pickle.load(f)

    # Build mappings
    unique_topics = sorted(df["topic"].unique())
    topic_to_idx = {t: i for i, t in enumerate(unique_topics)}
    video_topics = df["topic"].values

    # Save mappings
    with open(VIDEO_ID_MAP_PKL, "wb") as f:
        pickle.dump({i: row.to_dict() for i, (_, row) in enumerate(df.iterrows())}, f)
    with open(TOPIC_ID_MAP_PKL, "wb") as f:
        pickle.dump(topic_to_idx, f)

    # Build topic embeddings matrix
    num_topics = len(unique_topics)
    topic_embeddings = np.zeros((num_topics, N2V_DIMENSIONS))
    for tid, idx in topic_to_idx.items():
        node_name = f"topic_{tid}"
        if node_name in node_embeddings:
            topic_embeddings[idx] = node_embeddings[node_name]

    interactions = []

    for user_id in range(NUM_SIMULATED_USERS):
        # Latent user traits
        engagement = np.clip(np.random.normal(0.6, 0.2), 0.1, 1.0)
        curiosity = np.clip(np.random.normal(0.5, 0.25), 0.1, 1.0)
        persistence = np.clip(np.random.normal(0.5, 0.25), 0.1, 1.0)

        # Preferred topics (2-4 topics the user focuses on)
        n_preferred = np.random.randint(2, min(5, num_topics + 1))
        preferred_topics = np.random.choice(unique_topics, size=n_preferred, replace=False)

        # Number of interactions
        n_interactions = np.random.randint(
            MIN_INTERACTIONS_PER_USER,
            MAX_INTERACTIONS_PER_USER + 1
        )

        # Track accumulated mastery per topic for this user
        user_mastery = {t: 0.0 for t in unique_topics}

        for step in range(n_interactions):
            # Topic selection: mix of preferred topics + exploration
            if np.random.random() < (1 - curiosity * 0.4):
                topic = np.random.choice(preferred_topics)
            else:
                topic = np.random.choice(unique_topics)

            # Select a video from this topic
            topic_videos = np.where(video_topics == topic)[0]
            if len(topic_videos) == 0:
                continue
            video_idx = np.random.choice(topic_videos)
            difficulty = difficulties[video_idx] if video_idx < len(difficulties) else 0.5

            # Watch signal: higher engagement + lower difficulty = more watched
            base_signal = engagement * (1 - difficulty * 0.5) + np.random.normal(0, 0.1)
            watch_signal = np.clip(base_signal, 0, 1)

            # Mastery gain: depends on watch signal and difficulty match
            gap = difficulty - user_mastery[topic]
            mastery_gain = watch_signal * max(0, min(1, 0.5 + gap)) * 0.1 * persistence
            user_mastery[topic] = min(1.0, user_mastery[topic] + mastery_gain)

            # Target: did the user "master" the topic by this point?
            mastery_label = 1 if user_mastery[topic] > 0.5 else 0

            timestamp = step  # Sequential ordering

            interactions.append({
                "user_id": user_id,
                "timestamp": timestamp,
                "video_idx": video_idx,
                "topic_id": topic,
                "topic_idx": topic_to_idx[topic],
                "difficulty": difficulty,
                "watch_signal": watch_signal,
                "mastery_label": mastery_label,
                "accumulated_mastery": user_mastery[topic]
            })

    result_df = pd.DataFrame(interactions)
    result_df.to_csv(USER_INTERACTIONS_CSV, index=False)

    print(f"  → Generated {len(result_df)} interactions for {NUM_SIMULATED_USERS} users")
    print(f"  → Mastery distribution: {result_df['mastery_label'].value_counts().to_dict()}")

    return result_df


if __name__ == "__main__":
    simulate_interactions()
