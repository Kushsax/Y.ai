"""
Module 1a: Build a rich NetworkX knowledge graph from clustered topic data.

Reads clustered_topics.csv (BERTopic output) and topic_info.csv to construct:
- Topic nodes (with keyword representations)
- Video nodes (with metadata)
- Topic → Video edges (membership)
- Topic → Topic edges (vocabulary overlap similarity)
"""
import pandas as pd
import numpy as np
import networkx as nx
import pickle
import ast
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from adaptive_engine.config import (
    CLUSTERED_TOPICS_CSV, TOPIC_INFO_CSV, GRAPH_PICKLE, RANDOM_SEED
)

def load_topic_keywords(topic_info_path: str) -> dict:
    """Parse topic_info.csv to extract keyword lists per topic."""
    df = pd.read_csv(topic_info_path)
    topic_keywords = {}
    for _, row in df.iterrows():
        tid = int(row["Topic"])
        if tid == -1:
            continue
        try:
            rep = ast.literal_eval(row["Representation"])
            topic_keywords[tid] = set(rep)
        except:
            topic_keywords[tid] = set()
    return topic_keywords


def compute_topic_similarity(kw_a: set, kw_b: set) -> float:
    """Jaccard similarity between two keyword sets."""
    if not kw_a or not kw_b:
        return 0.0
    intersection = len(kw_a & kw_b)
    union = len(kw_a | kw_b)
    return intersection / union if union > 0 else 0.0


def build_knowledge_graph():
    """Constructs a NetworkX graph from BERTopic clustered data."""
    print("[Module 1] Loading clustered topics...")
    df = pd.read_csv(CLUSTERED_TOPICS_CSV)

    # Filter out noise cluster (-1)
    df = df[df["topic"] != -1].reset_index(drop=True)
    print(f"  → {len(df)} educational videos across {df['topic'].nunique()} topics")

    # Load topic keywords for inter-topic edges
    topic_keywords = load_topic_keywords(TOPIC_INFO_CSV)

    G = nx.Graph()

    # 1. Create topic nodes
    unique_topics = df["topic"].unique()
    for tid in unique_topics:
        topic_name = f"topic_{tid}"
        keywords = list(topic_keywords.get(tid, []))[:5]
        G.add_node(topic_name,
                   type="topic",
                   topic_id=tid,
                   keywords=keywords,
                   label=f"Topic {tid}: {', '.join(keywords[:3])}")

    # 2. Create video nodes + topic→video edges
    for idx, row in df.iterrows():
        vid = f"video_{idx}"
        G.add_node(vid,
                   type="video",
                   video_idx=idx,
                   title=str(row.get("title", "")),
                   channel=str(row.get("channel", "")),
                   query=str(row.get("query", "")),
                   topic_id=int(row["topic"]),
                   topic_confidence=float(row.get("topic_confidence", 0.5)))

        topic_name = f"topic_{int(row['topic'])}"
        edge_weight = float(row.get("topic_confidence", 0.5))
        G.add_edge(topic_name, vid, weight=edge_weight, relation="contains")

    # 3. Create topic→topic edges based on keyword overlap
    topic_list = list(unique_topics)
    for i in range(len(topic_list)):
        for j in range(i + 1, len(topic_list)):
            ta, tb = topic_list[i], topic_list[j]
            sim = compute_topic_similarity(
                topic_keywords.get(ta, set()),
                topic_keywords.get(tb, set())
            )
            if sim > 0.05:  # Only add meaningful edges
                G.add_edge(f"topic_{ta}", f"topic_{tb}",
                           weight=sim, relation="related")

    print(f"  → Graph built: {G.number_of_nodes()} nodes, {G.number_of_edges()} edges")

    # Persist
    with open(GRAPH_PICKLE, "wb") as f:
        pickle.dump(G, f)
    print(f"  → Saved to {GRAPH_PICKLE}")

    return G


if __name__ == "__main__":
    build_knowledge_graph()
