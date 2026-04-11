# main.py
# -------------------------------------------------------------
# Deep YouTube Educational Classifier Pipeline (v3)
#
# Install:
# uv add yt-dlp pandas tqdm scikit-learn mlflow joblib
#
# Train:
# uv run main.py
#
# Predict:
# uv run main.py --predict -t "Linear Algebra Explained" -d "Eigenvalues intuition"
#
# MLflow UI:
# uv run mlflow ui --backend-store-uri sqlite:///mlflow.db
# -------------------------------------------------------------

import re
import os
import time
import random
import joblib
import argparse
import warnings
import pandas as pd
from tqdm import tqdm
from yt_dlp import YoutubeDL

from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    roc_auc_score,
)
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

import mlflow
import mlflow.sklearn

warnings.filterwarnings("ignore")


# ==========================================================
# CONFIG
# ==========================================================

DATASET_FILE = "youtube_edu_dataset.csv"
MODEL_FILE = "model.joblib"

mlflow.set_tracking_uri("sqlite:///mlflow.db")
mlflow.set_experiment("youtube-education-classifier")


# ==========================================================
# QUERIES
# ==========================================================

EDU_QUERIES = [
    "python tutorial", "cpp tutorial", "java full course",
    "rust programming tutorial", "javascript tutorial",
    "react tutorial", "nodejs backend tutorial",
    "system design explained", "django tutorial",
    "docker tutorial", "kubernetes tutorial",

    "data structures tutorial", "algorithms lecture",
    "competitive programming tutorial",
    "codeforces editorial", "segment tree explained",
    "dynamic programming tutorial",
    "graph algorithms tutorial",

    "calculus lecture", "linear algebra tutorial",
    "probability statistics explained",
    "number theory tutorial",
    "discrete mathematics lecture",

    "quantum mechanics lecture",
    "thermodynamics tutorial",
    "electromagnetism explained",

    "biology lecture", "chemistry tutorial",
    "organic chemistry explained",

    "machine learning lecture",
    "deep learning tutorial",

    "stock market basics",
    "options trading explained",
    "quant finance lecture",
    "economics explained",
]

NON_EDU_QUERIES = [
    "funny videos", "gaming montage",
    "minecraft gameplay", "pubg live",
    "free fire live", "daily vlog",
    "reaction compilation", "music video",
    "movie trailer", "prank challenge",
    "24 hour challenge", "viral shorts",
    "memes compilation", "football highlights",
    "celebrity gossip", "roast video",
    "stream highlights", "asmr relaxing"
]


# ==========================================================
# KEYWORDS
# ==========================================================

EDU_KEYWORDS = {
    "tutorial", "course", "lecture",
    "explained", "lesson", "learn",
    "guide", "beginner", "advanced",
    "editorial", "how to",
    "fundamentals", "bootcamp",
    "problem solving",
}

NON_EDU_KEYWORDS = {
    "prank", "reaction", "vlog",
    "challenge", "funny", "meme",
    "music", "song", "trailer",
    "roast", "shorts", "live",
    "stream", "gameplay",
    "highlights", "24 hour",
}


# ==========================================================
# HELPERS
# ==========================================================

def clean_text(text):
    text = str(text or "")
    text = text.lower()
    text = re.sub(r"http\S+", "", text)
    text = re.sub(r"[^a-z0-9\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def auto_label(title, desc, seed=None):
    txt = clean_text((title or "") + " " + (desc or ""))

    edu_score = sum(1 for x in EDU_KEYWORDS if x in txt)
    non_score = sum(1 for x in NON_EDU_KEYWORDS if x in txt)

    if seed == "edu":
        edu_score += 2
    elif seed == "non":
        non_score += 2

    return 1 if edu_score >= non_score else 0


# ==========================================================
# SCRAPER
# ==========================================================

def search_youtube(query, limit=50):
    ydl_opts = {
        "quiet": True,
        "extract_flat": True,
        "skip_download": True,
        "ignoreerrors": True,
    }

    rows = []

    with YoutubeDL(ydl_opts) as ydl:
        try:
            info = ydl.extract_info(
                f"ytsearch{limit}:{query}",
                download=False
            )

            for e in info.get("entries", []):
                if not e:
                    continue

                vid = e.get("id", "")

                rows.append({
                    "query": query,
                    "title": e.get("title") or "",
                    "description": e.get("description") or "",
                    "channel": e.get("channel") or "",
                    "url": f"https://youtube.com/watch?v={vid}",
                })

        except Exception as ex:
            print("Search error:", query, ex)

    return rows


def collect_group(queries, seed_name):
    rows = []

    for q in tqdm(queries):
        videos = search_youtube(q, limit=50)

        for v in videos:
            rows.append({
                **v,
                "label": auto_label(
                    v["title"],
                    v["description"],
                    seed_name
                )
            })

        time.sleep(random.uniform(0.7, 1.5))

    return rows


def build_dataset():
    print("Scraping educational samples...")
    edu_rows = collect_group(EDU_QUERIES, "edu")

    print("\nScraping non-educational samples...")
    non_rows = collect_group(NON_EDU_QUERIES, "non")

    df = pd.DataFrame(edu_rows + non_rows)

    df.drop_duplicates(
        subset=["title", "channel"],
        inplace=True
    )

    pos = df[df["label"] == 1]
    neg = df[df["label"] == 0]

    m = min(len(pos), len(neg))

    pos = pos.sample(m, random_state=42)
    neg = neg.sample(m, random_state=42)

    df = pd.concat([pos, neg]).sample(
        frac=1,
        random_state=42
    ).reset_index(drop=True)

    return df


# ==========================================================
# TRAIN
# ==========================================================

def train_model(df):
    df["text"] = (
        df["title"].fillna("") + " " +
        df["description"].fillna("")
    )

    X = df["text"]
    y = df["label"]

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        stratify=y,
        random_state=42
    )

    model = Pipeline([
        (
            "tfidf",
            TfidfVectorizer(
                stop_words="english",
                ngram_range=(1, 2),
                min_df=2,
                max_features=25000
            )
        ),
        (
            "clf",
            LogisticRegression(
                max_iter=1500,
                class_weight="balanced",
                n_jobs=-1
            )
        )
    ])

    with mlflow.start_run():

        model.fit(X_train, y_train)

        preds = model.predict(X_test)
        probs = model.predict_proba(X_test)[:, 1]

        acc = accuracy_score(y_test, preds)
        f1 = f1_score(y_test, preds)
        roc = roc_auc_score(y_test, probs)

        print("\nAccuracy :", round(acc, 4))
        print("F1 Score :", round(f1, 4))
        print("ROC AUC  :", round(roc, 4))

        print("\nConfusion Matrix:")
        print(confusion_matrix(y_test, preds))

        print("\nClassification Report:\n")
        print(classification_report(y_test, preds))

        mlflow.log_param("model", "TFIDF + LogisticRegression")
        mlflow.log_metric("accuracy", acc)
        mlflow.log_metric("f1_score", f1)
        mlflow.log_metric("roc_auc", roc)

        mlflow.sklearn.log_model(
            sk_model=model,
            name="model"
        )

    joblib.dump(model, MODEL_FILE)

    print(f"\nSaved model -> {MODEL_FILE}")
    return model


# ==========================================================
# PREDICT
# ==========================================================

def predict_cli(title, desc):
    if not os.path.exists(MODEL_FILE):
        print("No trained model found.")
        print("Run: uv run main.py")
        return

    model = joblib.load(MODEL_FILE)

    text = (title or "") + " " + (desc or "")

    pred = model.predict([text])[0]
    prob = model.predict_proba([text])[0][1]

    label = "Educational" if pred == 1 else "Non-Educational"

    print("Prediction :", label)
    print("Confidence :", round(prob, 4))


# ==========================================================
# MAIN
# ==========================================================

def main():
    df = build_dataset()

    print("\nDataset Size:", len(df))
    print(df["label"].value_counts())

    df.to_csv(DATASET_FILE, index=False)
    print(f"\nSaved dataset -> {DATASET_FILE}")

    train_model(df)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--predict",
        action="store_true"
    )

    parser.add_argument(
        "-t",
        "--title",
        type=str,
        default=""
    )

    parser.add_argument(
        "-d",
        "--desc",
        type=str,
        default=""
    )

    args = parser.parse_args()

    if args.predict:
        predict_cli(args.title, args.desc)
    else:
        main()