"""
Module 2a: Generate semantic embeddings from video title + description + query.

Uses the same SentenceTransformer (all-MiniLM-L6-v2) already in the codebase
for consistency with the BERTopic clustering pipeline.
"""
import numpy as np
import pandas as pd
from sentence_transformers import SentenceTransformer
import sys, os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from adaptive_engine.config import (
    CLUSTERED_TOPICS_CSV, SEMANTIC_EMBEDDINGS_NPY, SBERT_MODEL
)


def generate_semantic_embeddings():
    """Generate sentence-BERT embeddings for all educational videos."""
    print("[Module 2] Loading clustered topics for embedding...")
    df = pd.read_csv(CLUSTERED_TOPICS_CSV)
    df = df[df["topic"] != -1].reset_index(drop=True)

    # Combine text fields for richer embeddings
    texts = []
    for _, row in df.iterrows():
        title = str(row.get("title", ""))
        desc = str(row.get("description", ""))[:300]  # Truncate long descriptions
        query = str(row.get("query", ""))
        combined = f"{query}. {title}. {desc}".strip()
        texts.append(combined)

    print(f"  → Encoding {len(texts)} video texts with {SBERT_MODEL}...")
    model = SentenceTransformer(SBERT_MODEL)
    embeddings = model.encode(texts, show_progress_bar=True, batch_size=64)
    embeddings = np.array(embeddings)

    np.save(SEMANTIC_EMBEDDINGS_NPY, embeddings)
    print(f"  → Saved embeddings shape {embeddings.shape} to {SEMANTIC_EMBEDDINGS_NPY}")

    return embeddings


if __name__ == "__main__":
    generate_semantic_embeddings()
