"""
End-to-end training pipeline for the Adaptive Learning Engine.

Orchestrates all 5 modules sequentially:
1. Build knowledge graph + embeddings + metrics
2. Compute content difficulty scores
3. Simulate user interactions + train mastery GRU
4. (Propagation + Recommendation are inference-time only)
"""
import sys, os

# Ensure proper import resolution
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

def run_full_pipeline():
    print("=" * 60)
    print("ADAPTIVE LEARNING ENGINE — FULL TRAINING PIPELINE")
    print("=" * 60)

    # ── Module 1: Knowledge Graph ────────────────────────────
    print("\n" + "─" * 60)
    print("PHASE 1: Knowledge Graph Construction")
    print("─" * 60)

    from adaptive_engine._1_graph_embeddings.build_graph import build_knowledge_graph
    build_knowledge_graph()

    from adaptive_engine._1_graph_embeddings.compute_embeddings import compute_embeddings
    compute_embeddings()

    from adaptive_engine._1_graph_embeddings.compute_metrics import compute_metrics
    compute_metrics()

    # ── Module 2: Difficulty Estimation ──────────────────────
    print("\n" + "─" * 60)
    print("PHASE 2: Content Difficulty Estimation")
    print("─" * 60)

    from adaptive_engine._2_difficulty_estimation.semantic_embeddings import generate_semantic_embeddings
    generate_semantic_embeddings()

    from adaptive_engine._2_difficulty_estimation.difficulty_scorer import compute_difficulty_scores
    compute_difficulty_scores()

    # ── Module 3: Mastery Model ──────────────────────────────
    print("\n" + "─" * 60)
    print("PHASE 3: Knowledge Mastery Model Training")
    print("─" * 60)

    from adaptive_engine._3_mastery_model.simulate_interactions import simulate_interactions
    simulate_interactions()

    from adaptive_engine._3_mastery_model.train_mastery import train_mastery_model
    train_mastery_model()

    # ── Done ─────────────────────────────────────────────────
    print("\n" + "=" * 60)
    print("PIPELINE COMPLETE — All artifacts saved to artifacts/")
    print("=" * 60)

    # List saved artifacts
    artifacts_dir = os.path.join(os.path.dirname(__file__), "artifacts")
    print("\nSaved Artifacts:")
    for f in sorted(os.listdir(artifacts_dir)):
        fpath = os.path.join(artifacts_dir, f)
        size_mb = os.path.getsize(fpath) / (1024 * 1024)
        print(f"  → {f} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    run_full_pipeline()
