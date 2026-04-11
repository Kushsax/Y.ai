import os
import joblib
import mlflow
import mlflow.sklearn
import pandas as pd
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score

MODEL_FILE = "edu_classifier.joblib"
mlflow.set_tracking_uri("http://127.0.0.1:5000")
mlflow.set_experiment("LearnOS_Youtube_Pipeline")

class EduClassifier:
    def __init__(self):
        self.model = None

    def load_model(self, model_path=MODEL_FILE):
        if os.path.exists(model_path):
            self.model = joblib.load(model_path)
            print(f"Loaded classifier from {model_path}.")
        else:
            print("No model found. Please train first.")

    def train(self, df: pd.DataFrame):
        if "text" not in df.columns:
            df["text"] = df["title"].fillna("") + " " + df.get("description", pd.Series([""]*len(df))).fillna("")
        X = df["text"]
        y = df["label"]
        
        self.model = Pipeline([
            ("tfidf", TfidfVectorizer(stop_words="english", ngram_range=(1, 2), min_df=2, max_features=25000)),
            ("clf", LogisticRegression(max_iter=1500, class_weight="balanced", n_jobs=-1))
        ])

        print("-> Connecting to MLFlow...")
        with mlflow.start_run(run_name="edu_classifier"):
            print("-> Fitting model natively via sklearn...")
            self.model.fit(X, y)
            print("-> Predicting metrics...")
            preds = self.model.predict(X)
            acc = accuracy_score(y, preds)
            print("-> Logging metrics to MLflow server...")
            mlflow.log_metric("train_accuracy", acc)
            mlflow.log_param("model_type", "LogisticRegression")
            mlflow.log_param("n_samples", len(X))
        
        joblib.dump(self.model, MODEL_FILE)
        print(f"Trained & Saved model -> {MODEL_FILE}")

    def filter_educational(self, df: pd.DataFrame) -> pd.DataFrame:
        """Returns only the rows classified as educational."""
        if not self.model:
            self.load_model()
        if not self.model: return df
        
        # Ensure 'text' exists
        if "text" not in df.columns:
            df["text"] = df["title"].fillna("") + " " + df.get("description", pd.Series([""]*len(df))).fillna("")
        
        preds = self.model.predict(df["text"])
        df["is_edu"] = preds
        return df[df["is_edu"] == 1].copy()
