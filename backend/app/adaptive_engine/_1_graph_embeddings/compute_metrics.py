"""
Module 1c: Compute graph structural metrics for every node.

Metrics: degree centrality, betweenness centrality, PageRank,
community membership (greedy modularity), distance to core topics.
"""
import pickle
import pandas as pd
import networkx as nx
from networkx.algorithms.community import greedy_modularity_communities
import sys, os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from adaptive_engine.config import GRAPH_PICKLE, GRAPH_METRICS_CSV


def compute_metrics():
    """Compute centrality, community, and distance metrics for all nodes."""
    print("[Module 1] Loading knowledge graph for metric computation...")
    with open(GRAPH_PICKLE, "rb") as f:
        G = pickle.load(f)

    print("  → Computing degree centrality...")
    degree_cent = nx.degree_centrality(G)

    print("  → Computing betweenness centrality...")
    betweenness_cent = nx.betweenness_centrality(G, weight="weight")

    print("  → Computing PageRank...")
    pagerank = nx.pagerank(G, weight="weight")

    print("  → Detecting communities (greedy modularity)...")
    communities = list(greedy_modularity_communities(G))
    node_community = {}
    for i, comm in enumerate(communities):
        for node in comm:
            node_community[node] = i

    # Find the highest-degree topic node (core topic)
    topic_nodes = [n for n, d in G.nodes(data=True) if d.get("type") == "topic"]
    if topic_nodes:
        core_topic = max(topic_nodes, key=lambda n: G.degree(n))
    else:
        core_topic = list(G.nodes())[0]

    print(f"  → Core topic identified: {core_topic} (degree={G.degree(core_topic)})")
    print("  → Computing shortest path distances to core topic...")

    distances = {}
    for node in G.nodes():
        try:
            distances[node] = nx.shortest_path_length(G, node, core_topic)
        except nx.NetworkXNoPath:
            distances[node] = -1  # Unreachable

    # Assemble DataFrame
    rows = []
    for node in G.nodes():
        node_data = G.nodes[node]
        rows.append({
            "node_id": node,
            "type": node_data.get("type", "unknown"),
            "topic_id": node_data.get("topic_id", -1),
            "degree_centrality": degree_cent.get(node, 0),
            "betweenness_centrality": betweenness_cent.get(node, 0),
            "pagerank": pagerank.get(node, 0),
            "community": node_community.get(node, -1),
            "distance_to_core": distances.get(node, -1),
            "degree": G.degree(node)
        })

    df = pd.DataFrame(rows)
    df.to_csv(GRAPH_METRICS_CSV, index=False)
    print(f"  → Saved {len(df)} node metrics to {GRAPH_METRICS_CSV}")

    return df


if __name__ == "__main__":
    compute_metrics()
