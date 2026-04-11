"""
Module 4: Mastery Propagation via Graph Structure.

After computing mastery for directly-watched topics, propagate
partial learning to related topics using edge weights and decay.

Formula: mastery(neighbor) += α × mastery_gain × edge_weight
All mastery values clamped to [0, 1].
"""
import pickle
import numpy as np
import networkx as nx
import sys, os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from adaptive_engine.config import GRAPH_PICKLE, PROPAGATION_ALPHA


def load_graph():
    with open(GRAPH_PICKLE, "rb") as f:
        return pickle.load(f)


def propagate_mastery(mastery_vector: dict, graph: nx.Graph = None,
                      alpha: float = PROPAGATION_ALPHA) -> dict:
    """
    Propagate mastery gains to neighboring topics in the knowledge graph.

    Args:
        mastery_vector: dict mapping topic_id → mastery score [0,1]
        graph: NetworkX graph (loaded if None)
        alpha: decay factor for propagation

    Returns:
        Updated mastery_vector with propagated scores
    """
    if graph is None:
        graph = load_graph()

    updated = dict(mastery_vector)

    # Get topic nodes only
    topic_nodes = [n for n, d in graph.nodes(data=True) if d.get("type") == "topic"]

    for topic_node in topic_nodes:
        # Extract topic_id from node name (e.g., "topic_5" → 5)
        try:
            tid = int(topic_node.split("_")[1])
        except (ValueError, IndexError):
            continue

        if tid not in mastery_vector:
            continue

        current_mastery = mastery_vector[tid]
        if current_mastery <= 0:
            continue

        # Find neighboring topic nodes
        for neighbor in graph.neighbors(topic_node):
            neighbor_data = graph.nodes[neighbor]
            if neighbor_data.get("type") != "topic":
                continue

            try:
                neighbor_tid = int(neighbor.split("_")[1])
            except (ValueError, IndexError):
                continue

            # Get edge weight
            edge_weight = graph[topic_node][neighbor].get("weight", 0.5)

            # Propagate
            gain = alpha * current_mastery * edge_weight
            if neighbor_tid not in updated:
                updated[neighbor_tid] = 0.0
            updated[neighbor_tid] = min(1.0, updated[neighbor_tid] + gain)

    return updated


def demonstrate_propagation():
    """Demo: show how mastery spreads through the graph."""
    print("[Module 4] Demonstrating mastery propagation...")
    graph = load_graph()

    topic_nodes = [n for n, d in graph.nodes(data=True) if d.get("type") == "topic"]
    print(f"  → {len(topic_nodes)} topic nodes in graph")

    # Simulate: user has mastered topic 1
    initial_mastery = {}
    for tn in topic_nodes:
        try:
            tid = int(tn.split("_")[1])
            initial_mastery[tid] = 0.0
        except:
            pass

    if initial_mastery:
        first_topic = list(initial_mastery.keys())[0]
        initial_mastery[first_topic] = 0.8
        print(f"  → Initial mastery: Topic {first_topic} = 0.8, all others = 0.0")

        propagated = propagate_mastery(initial_mastery, graph)

        print("  → After propagation:")
        for tid, score in sorted(propagated.items()):
            if score > 0:
                print(f"     Topic {tid}: {score:.4f}")


if __name__ == "__main__":
    demonstrate_propagation()
