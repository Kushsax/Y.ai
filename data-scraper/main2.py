# main2.py
# -------------------------------------------------------------
# Topic Discovery / Clustering on youtube_edu_dataset.csv
#
# Install:
# uv add pandas bertopic sentence-transformers hdbscan umap-learn plotly openpyxl
#
# Run:
# uv run main2.py
#
# Outputs:
# clustered_topics.csv
# topic_info.csv
# topic_map.html
# hierarchy.html
# -------------------------------------------------------------

import warnings
warnings.filterwarnings("ignore")

import pandas as pd
from bertopic import BERTopic
from sentence_transformers import SentenceTransformer
from sklearn.feature_extraction.text import CountVectorizer


# ==========================================================
# CONFIG
# ==========================================================

INPUT_FILE = "youtube_edu_dataset.csv"
OUTPUT_FILE = "clustered_topics.csv"
TOPIC_INFO_FILE = "topic_info.csv"

EMBED_MODEL = "all-MiniLM-L6-v2"
MIN_TOPIC_SIZE = 12


# ==========================================================
# LOAD DATA
# ==========================================================

def load_data():
    df = pd.read_csv(INPUT_FILE)

    # use only educational rows if label exists
    if "label" in df.columns:
        df = df[df["label"] == 1].copy()

    df["title"] = df["title"].fillna("")
    df["description"] = df["description"].fillna("")

    df["text"] = (
        df["title"].astype(str) + ". " +
        df["description"].astype(str)
    )

    df = df[df["text"].str.strip() != ""].reset_index(drop=True)

    return df


# ==========================================================
# BUILD MODEL
# ==========================================================

def build_topic_model():
    embedding_model = SentenceTransformer(EMBED_MODEL)

    vectorizer = CountVectorizer(
        stop_words="english",
        ngram_range=(1, 2),
        min_df=2
    )

    model = BERTopic(
        embedding_model=embedding_model,
        vectorizer_model=vectorizer,
        min_topic_size=MIN_TOPIC_SIZE,
        calculate_probabilities=True,
        verbose=True
    )

    return model


# ==========================================================
# TRAIN TOPIC MODEL
# ==========================================================

def run_topics(df):
    texts = df["text"].tolist()

    model = build_topic_model()

    topics, probs = model.fit_transform(texts)

    df["topic"] = topics

    # confidence score
    conf = []
    for p in probs:
        try:
            conf.append(float(max(p)))
        except:
            conf.append(0.0)

    df["topic_confidence"] = conf

    return df, model


# ==========================================================
# SAVE OUTPUTS
# ==========================================================

def save_outputs(df, model):
    df.to_csv(OUTPUT_FILE, index=False)

    topic_info = model.get_topic_info()
    topic_info.to_csv(TOPIC_INFO_FILE, index=False)

    # interactive visualizations
    fig = model.visualize_topics()
    fig.write_html("topic_map.html")

    fig2 = model.visualize_hierarchy()
    fig2.write_html("hierarchy.html")

    print("\nSaved:")
    print(" - clustered_topics.csv")
    print(" - topic_info.csv")
    print(" - topic_map.html")
    print(" - hierarchy.html")


# ==========================================================
# PRINT SUMMARY
# ==========================================================

def print_summary(model):
    info = model.get_topic_info()

    print("\nDiscovered Topics:\n")
    print(info.head(20).to_string(index=False))

    print("\nExamples:\n")

    for topic_id in info["Topic"].head(10):
        if topic_id == -1:
            continue

        words = model.get_topic(topic_id)
        if not words:
            continue

        top_words = ", ".join([w for w, _ in words[:8]])
        print(f"Topic {topic_id}: {top_words}")


# ==========================================================
# MAIN
# ==========================================================

def main():
    print("Loading dataset...")
    df = load_data()

    print("Rows:", len(df))

    print("\nTraining BERTopic...")
    df, model = run_topics(df)

    save_outputs(df, model)

    print_summary(model)


if __name__ == "__main__":
    main()