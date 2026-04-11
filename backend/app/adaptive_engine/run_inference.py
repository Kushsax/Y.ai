"""
End-to-end inference script for the Adaptive Learning Engine.

Given a user's interaction history, computes:
1. Current mastery vector (via GRU model)
2. Propagated mastery (via graph structure)
3. Top-N recommendations (via ZPD engine)
4. Returns structured JSON output
"""
import json
import numpy as np
import pandas as pd
import pickle
import torch
import sys, os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from adaptive_engine.config import (
    NODE_EMBEDDINGS_PKL, TOPIC_ID_MAP_PKL, MASTERY_MODEL_PT,
    DIFFICULTY_SCORES_CSV, N2V_DIMENSIONS, GRU_INPUT_DIM,
    GRU_HIDDEN_DIM, GRU_NUM_LAYERS, GRU_DROPOUT
)
from adaptive_engine._3_mastery_model.sequence_model import MasteryGRU
from adaptive_engine._4_mastery_propagation.propagator import propagate_mastery
from adaptive_engine._5_recommendation.recommender import recommend


def load_model_and_embeddings():
    """Load all necessary artifacts for inference."""
    with open(NODE_EMBEDDINGS_PKL, "rb") as f:
        node_embeddings = pickle.load(f)
    with open(TOPIC_ID_MAP_PKL, "rb") as f:
        topic_to_idx = pickle.load(f)

    # Build topic embedding matrix
    num_topics = len(topic_to_idx)
    topic_embeddings = np.zeros((num_topics, N2V_DIMENSIONS))
    for tid, idx in topic_to_idx.items():
        node_name = f"topic_{tid}"
        if node_name in node_embeddings:
            topic_embeddings[idx] = node_embeddings[node_name]

    # Load GRU model
    device = torch.device("cpu")
    model = MasteryGRU(GRU_INPUT_DIM, GRU_HIDDEN_DIM, GRU_NUM_LAYERS, GRU_DROPOUT)

    if os.path.exists(MASTERY_MODEL_PT):
        model.load_state_dict(torch.load(MASTERY_MODEL_PT, map_location=device))
    model.eval()

    return model, topic_embeddings, topic_to_idx


def predict_mastery_for_user(interaction_history: list, model, topic_embeddings, topic_to_idx):
    """
    Predict mastery per topic given a user's interaction history.

    Args:
        interaction_history: list of dicts with keys: topic_id, difficulty, watch_signal
    """
    idx_to_topic = {v: k for k, v in topic_to_idx.items()}
    mastery_vector = {}

    # For each topic the user has interacted with, build a sequence
    topic_interactions = {}
    for interaction in interaction_history:
        tid = interaction["topic_id"]
        if tid not in topic_interactions:
            topic_interactions[tid] = []
        topic_interactions[tid].append(interaction)

    for tid, interactions in topic_interactions.items():
        if tid not in topic_to_idx:
            continue

        topic_idx = topic_to_idx[tid]
        seq_features = []

        for inter in interactions:
            if topic_idx < len(topic_embeddings):
                temb = topic_embeddings[topic_idx]
            else:
                temb = np.zeros(N2V_DIMENSIONS)

            feature = np.concatenate([
                temb,
                [float(inter["difficulty"])],
                [float(inter["watch_signal"])]
            ])
            seq_features.append(feature)

        seq = np.array(seq_features)
        padded = np.zeros((80, GRU_INPUT_DIM))
        actual_len = min(len(seq), 80)
        padded[:actual_len] = seq[:actual_len]

        with torch.no_grad():
            x = torch.FloatTensor(padded).unsqueeze(0)
            length = torch.LongTensor([actual_len])
            pred = model(x, length).item()

        mastery_vector[tid] = pred

    return mastery_vector


def run_inference(user_history: list = None):
    """Full inference pipeline for a single user."""
    print("=" * 60)
    print("ADAPTIVE LEARNING ENGINE — INFERENCE")
    print("=" * 60)

    model, topic_embeddings, topic_to_idx = load_model_and_embeddings()

    # If no history provided, generate a sample one
    if user_history is None:
        diff_df = pd.read_csv(DIFFICULTY_SCORES_CSV)
        sample_topics = diff_df["topic"].unique()[:5]
        user_history = []
        for tid in sample_topics:
            topic_vids = diff_df[diff_df["topic"] == tid]
            for _, row in topic_vids.head(3).iterrows():
                user_history.append({
                    "topic_id": int(tid),
                    "difficulty": float(row["difficulty_score"]),
                    "watch_signal": np.random.uniform(0.5, 1.0)
                })

    print(f"\n1. Processing {len(user_history)} interactions...")

    # Step 1: Predict raw mastery
    mastery = predict_mastery_for_user(user_history, model, topic_embeddings, topic_to_idx)
    print(f"\n2. Raw mastery computed for {len(mastery)} topics:")
    for tid, score in sorted(mastery.items()):
        print(f"   Topic {tid}: {score:.4f}")

    # Step 2: Propagate mastery through graph
    propagated = propagate_mastery(mastery)
    new_topics = {k: v for k, v in propagated.items() if k not in mastery and v > 0}
    print(f"\n3. Mastery propagated to {len(new_topics)} additional topics")
    for tid, score in sorted(new_topics.items()):
        print(f"   Topic {tid}: {score:.4f} (propagated)")

    # Step 3: Generate recommendations
    watched = set()
    recs = recommend(propagated, watched_videos=watched, top_n=10)
    print(f"\n4. Top 10 Recommendations:")
    for _, row in recs.iterrows():
        print(f"   [{row['total_score']:.3f}] T{int(row['topic'])} | "
              f"D={row['difficulty']:.2f} | {row['title'][:55]}")

    # Step 4: Build output JSON
    output = {
        "mastery_vector": {str(k): round(v, 4) for k, v in propagated.items()},
        "recommendations": [
            {
                "title": row["title"],
                "topic": int(row["topic"]),
                "difficulty": round(row["difficulty"], 3),
                "score": round(row["total_score"], 3)
            }
            for _, row in recs.iterrows()
        ]
    }

    print(f"\n5. Structured JSON Output:")
    print(json.dumps(output, indent=2))

    return output


if __name__ == "__main__":
    run_inference()
