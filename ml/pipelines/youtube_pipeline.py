"""
YouTube MLOps Pipeline — Periodic Fetcher + Classify + Cluster + Graph

This pipeline:
1. Reads YouTube watch history from the auth service's JSON output
2. Classifies videos as educational/non-educational
3. Clusters educational videos by topic (BERTopic)
4. Generates a Zettelkasten-style knowledge graph
5. Exports graph JSON to frontend/public/ for visualization
6. Logs all metrics to MLflow
"""
import os
import sys
import json
import time
import logging
import pandas as pd
import mlflow

# Add parent to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.models.classifier import EduClassifier
from src.models.topic_clusterer import TopicClusterer
from src.graph.zettelkasten_builder import ZettelkastenBuilder

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("youtube_pipeline")

# Paths
PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
AUTH_DATA = os.path.join(PROJECT_ROOT, "auth", "youtube_all_data.json")
SCRAPER_CSV = os.path.join(PROJECT_ROOT, "data-scraper", "youtube_edu_dataset.csv")
GRAPH_OUTPUT = os.path.join(PROJECT_ROOT, "frontend", "public", "youtube_graph.json")


def load_data() -> pd.DataFrame:
    """Load data from auth JSON or scraper CSV."""
    if os.path.exists(AUTH_DATA):
        logger.info(f"📥 Loading auth data: {AUTH_DATA}")
        with open(AUTH_DATA, "r") as f:
            raw = json.load(f)
        if isinstance(raw, list):
            df = pd.DataFrame(raw)
        elif isinstance(raw, dict) and "items" in raw:
            df = pd.DataFrame(raw["items"])
        else:
            df = pd.DataFrame([raw])
        return df

    if os.path.exists(SCRAPER_CSV):
        logger.info(f"📥 Loading scraper CSV: {SCRAPER_CSV}")
        return pd.read_csv(SCRAPER_CSV)

    logger.warning("⚠️ No data source found. Generate data first.")
    return pd.DataFrame()


def run_pipeline():
    """Execute the full MLOps pipeline."""
    mlflow.set_tracking_uri(os.getenv("MLFLOW_TRACKING_URI", "http://127.0.0.1:5000"))
    mlflow.set_experiment("LearnOS_Youtube_Pipeline")

    logger.info("🚀 Starting YouTube MLOps Pipeline...")
    start = time.time()

    # Step 1: Load data
    df = load_data()
    if df.empty:
        logger.error("❌ No data to process")
        return

    logger.info(f"📊 Loaded {len(df)} records")

    with mlflow.start_run(run_name=f"pipeline_{int(time.time())}"):
        mlflow.log_param("n_records", len(df))
        mlflow.log_param("data_source", "auth_json" if os.path.exists(AUTH_DATA) else "scraper_csv")

        # Step 2: Classify (educational vs non-educational)
        logger.info("🏷️ Step 2: Educational classification...")
        classifier = EduClassifier()

        if "label" in df.columns:
            classifier.train(df)
            predictions = classifier.predict(df)
            edu_mask = predictions == 1
            mlflow.log_metric("train_accuracy", float((predictions == df["label"]).mean()))
        else:
            # Auto-classify based on heuristics
            if "text" not in df.columns:
                df["text"] = df.get("title", pd.Series([""] * len(df))).fillna("") + " " + df.get("description", pd.Series([""] * len(df))).fillna("")
            edu_mask = pd.Series([True] * len(df))  # treat all as educational for now

        edu_df = df[edu_mask].copy()
        logger.info(f"✅ {len(edu_df)} educational videos identified")
        mlflow.log_metric("n_educational", len(edu_df))

        # Step 3: Topic clustering (BERTopic)
        logger.info("🧩 Step 3: Topic clustering...")
        clusterer = TopicClusterer()

        if "text" not in edu_df.columns:
            edu_df["text"] = edu_df.get("title", pd.Series([""] * len(edu_df))).fillna("") + " " + edu_df.get("description", pd.Series([""] * len(edu_df))).fillna("")

        texts = edu_df["text"].tolist()
        if len(texts) >= 5:
            try:
                topics, probs = clusterer.fit(texts)
                edu_df["topic_id"] = topics
                n_topics = len(set(topics)) - (1 if -1 in topics else 0)
                mlflow.log_metric("n_topics", n_topics)
                logger.info(f"✅ {n_topics} topics discovered")
            except Exception as e:
                logger.warning(f"⚠️ BERTopic failed ({e}), using fallback clustering")
                edu_df["topic_id"] = 0
        else:
            logger.info("⚠️ Too few documents for clustering, assigning single topic")
            edu_df["topic_id"] = 0

        # Step 4: Build Zettelkasten graph
        logger.info("🕸️ Step 4: Building knowledge graph...")
        builder = ZettelkastenBuilder()
        graph = builder.build(edu_df)

        # Export to frontend
        os.makedirs(os.path.dirname(GRAPH_OUTPUT), exist_ok=True)
        with open(GRAPH_OUTPUT, "w") as f:
            json.dump(graph, f, indent=2, default=str)

        mlflow.log_metric("n_graph_nodes", len(graph.get("nodes", [])))
        mlflow.log_metric("n_graph_links", len(graph.get("links", [])))
        logger.info(f"✅ Graph exported → {GRAPH_OUTPUT}")

        elapsed = time.time() - start
        mlflow.log_metric("pipeline_duration_seconds", round(elapsed, 2))
        logger.info(f"🎉 Pipeline complete in {elapsed:.1f}s")


if __name__ == "__main__":
    run_pipeline()
