"""
Module 3c: Train the mastery GRU model with user-level split (no leakage).
"""
import numpy as np
import pandas as pd
import pickle
import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from sklearn.metrics import roc_auc_score
import sys, os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from adaptive_engine.config import (
    USER_INTERACTIONS_CSV, NODE_EMBEDDINGS_PKL, MASTERY_MODEL_PT,
    TOPIC_ID_MAP_PKL, N2V_DIMENSIONS, GRU_INPUT_DIM, GRU_HIDDEN_DIM,
    GRU_NUM_LAYERS, GRU_DROPOUT, MASTERY_LR, MASTERY_EPOCHS,
    MASTERY_BATCH_SIZE, RANDOM_SEED
)
from adaptive_engine._3_mastery_model.sequence_model import MasteryGRU


class InteractionDataset(Dataset):
    """Converts user interaction sequences into padded tensors."""

    def __init__(self, user_sequences, topic_embeddings, max_seq_len=80):
        self.sequences = []
        self.labels = []
        self.lengths = []

        for user_id, group in user_sequences:
            group = group.sort_values("timestamp")
            seq_features = []

            for _, row in group.iterrows():
                topic_idx = int(row["topic_idx"])
                # Get topic embedding
                if topic_idx < len(topic_embeddings):
                    temb = topic_embeddings[topic_idx]
                else:
                    temb = np.zeros(N2V_DIMENSIONS)

                feature = np.concatenate([
                    temb,                                     # 64-dim
                    [float(row["difficulty"])],                # 1-dim
                    [float(row["watch_signal"])]               # 1-dim
                ])
                seq_features.append(feature)

            seq_features = np.array(seq_features)
            actual_len = len(seq_features)

            # Pad or truncate to max_seq_len
            if actual_len > max_seq_len:
                seq_features = seq_features[-max_seq_len:]
                actual_len = max_seq_len

            padded = np.zeros((max_seq_len, GRU_INPUT_DIM))
            padded[:actual_len] = seq_features

            # Label: mastery state at the last interaction
            label = float(group.iloc[-1]["mastery_label"])

            self.sequences.append(torch.FloatTensor(padded))
            self.labels.append(torch.FloatTensor([label]))
            self.lengths.append(actual_len)

    def __len__(self):
        return len(self.sequences)

    def __getitem__(self, idx):
        return self.sequences[idx], self.labels[idx], self.lengths[idx]


def train_mastery_model():
    """Train the GRU model with user-level train/test split."""
    print("[Module 3] Training mastery model...")
    torch.manual_seed(RANDOM_SEED)
    np.random.seed(RANDOM_SEED)

    # Load data
    df = pd.read_csv(USER_INTERACTIONS_CSV)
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

    # User-level split (no data leakage)
    all_users = df["user_id"].unique()
    np.random.shuffle(all_users)
    split_idx = int(len(all_users) * 0.8)
    train_users = set(all_users[:split_idx])
    test_users = set(all_users[split_idx:])

    train_df = df[df["user_id"].isin(train_users)]
    test_df = df[df["user_id"].isin(test_users)]

    print(f"  → Train users: {len(train_users)}, Test users: {len(test_users)}")

    # Create datasets
    train_dataset = InteractionDataset(
        list(train_df.groupby("user_id")), topic_embeddings
    )
    test_dataset = InteractionDataset(
        list(test_df.groupby("user_id")), topic_embeddings
    )

    train_loader = DataLoader(train_dataset, batch_size=MASTERY_BATCH_SIZE, shuffle=True)
    test_loader = DataLoader(test_dataset, batch_size=MASTERY_BATCH_SIZE, shuffle=False)

    # Model
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model = MasteryGRU(GRU_INPUT_DIM, GRU_HIDDEN_DIM, GRU_NUM_LAYERS, GRU_DROPOUT).to(device)
    optimizer = torch.optim.Adam(model.parameters(), lr=MASTERY_LR)
    criterion = nn.BCELoss()

    # Training loop
    best_auc = 0.0
    for epoch in range(MASTERY_EPOCHS):
        model.train()
        total_loss = 0
        for sequences, labels, lengths in train_loader:
            sequences = sequences.to(device)
            labels = labels.to(device).squeeze(-1)
            lengths = torch.LongTensor(lengths)

            optimizer.zero_grad()
            preds = model(sequences, lengths)
            loss = criterion(preds, labels)
            loss.backward()
            optimizer.step()
            total_loss += loss.item()

        # Evaluate every 5 epochs
        if (epoch + 1) % 5 == 0:
            model.eval()
            all_preds, all_labels = [], []
            with torch.no_grad():
                for sequences, labels, lengths in test_loader:
                    sequences = sequences.to(device)
                    lengths = torch.LongTensor(lengths)
                    preds = model(sequences, lengths)
                    all_preds.extend(preds.cpu().numpy())
                    all_labels.extend(labels.squeeze(-1).numpy())

            try:
                auc = roc_auc_score(all_labels, all_preds)
            except:
                auc = 0.0

            avg_loss = total_loss / len(train_loader)
            print(f"  Epoch {epoch+1}/{MASTERY_EPOCHS} | Loss: {avg_loss:.4f} | Test AUC: {auc:.4f}")

            if auc > best_auc:
                best_auc = auc
                torch.save(model.state_dict(), MASTERY_MODEL_PT)

    print(f"  → Best Test AUC: {best_auc:.4f}")
    print(f"  → Model saved to {MASTERY_MODEL_PT}")

    return model


if __name__ == "__main__":
    train_mastery_model()
