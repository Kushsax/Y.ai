"""
Module 1b: Generate Node2Vec graph embeddings for all nodes.

Uses random walks on the knowledge graph + Word2Vec to produce
dense vector representations for every topic and video node.
"""
import pickle
import numpy as np
import sys, os
from gensim.models import Word2Vec
import networkx as nx

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from adaptive_engine.config import (
    GRAPH_PICKLE, NODE_EMBEDDINGS_PKL,
    N2V_DIMENSIONS, N2V_WALK_LENGTH, N2V_NUM_WALKS,
    N2V_P, N2V_Q, N2V_WORKERS, RANDOM_SEED
)


def biased_random_walk(G, start, walk_length, p=1.0, q=1.0):
    """Perform a single biased random walk (Node2Vec-style)."""
    walk = [start]
    for _ in range(walk_length - 1):
        cur = walk[-1]
        neighbors = list(G.neighbors(cur))
        if not neighbors:
            break

        if len(walk) == 1:
            walk.append(neighbors[np.random.randint(len(neighbors))])
        else:
            prev = walk[-2]
            probabilities = []
            for nbr in neighbors:
                weight = G[cur][nbr].get("weight", 1.0)
                if nbr == prev:
                    probabilities.append(weight / p)  # return parameter
                elif G.has_edge(nbr, prev):
                    probabilities.append(weight)       # BFS-like
                else:
                    probabilities.append(weight / q)   # DFS-like

            probabilities = np.array(probabilities)
            probabilities /= probabilities.sum()
            next_node = np.random.choice(neighbors, p=probabilities)
            walk.append(next_node)

    return walk


def generate_walks(G, num_walks, walk_length, p=1.0, q=1.0):
    """Generate all random walks for Node2Vec."""
    walks = []
    nodes = list(G.nodes())
    for _ in range(num_walks):
        np.random.shuffle(nodes)
        for node in nodes:
            walk = biased_random_walk(G, node, walk_length, p, q)
            walks.append([str(n) for n in walk])
    return walks


def compute_embeddings():
    """Run Node2Vec-style embedding generation."""
    print("[Module 1] Loading knowledge graph...")
    with open(GRAPH_PICKLE, "rb") as f:
        G = pickle.load(f)

    print(f"  → Graph loaded: {G.number_of_nodes()} nodes, {G.number_of_edges()} edges")

    np.random.seed(RANDOM_SEED)

    print(f"  → Generating {N2V_NUM_WALKS} random walks of length {N2V_WALK_LENGTH}...")
    walks = generate_walks(G, N2V_NUM_WALKS, N2V_WALK_LENGTH, N2V_P, N2V_Q)
    print(f"  → {len(walks)} total walks generated")

    print(f"  → Training Word2Vec on walks (dim={N2V_DIMENSIONS})...")
    model = Word2Vec(
        walks,
        vector_size=N2V_DIMENSIONS,
        window=10,
        min_count=1,
        sg=1,  # Skip-gram
        workers=N2V_WORKERS,
        epochs=5,
        seed=RANDOM_SEED
    )

    # Extract embeddings
    embeddings = {}
    for node in G.nodes():
        node_str = str(node)
        if node_str in model.wv:
            embeddings[node] = model.wv[node_str]
        else:
            embeddings[node] = np.zeros(N2V_DIMENSIONS)

    with open(NODE_EMBEDDINGS_PKL, "wb") as f:
        pickle.dump(embeddings, f)

    print(f"  → Saved {len(embeddings)} node embeddings to {NODE_EMBEDDINGS_PKL}")
    return embeddings


if __name__ == "__main__":
    compute_embeddings()
