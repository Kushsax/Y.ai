import os
import pandas as pd
from bertopic import BERTopic
from sentence_transformers import SentenceTransformer
from sklearn.feature_extraction.text import CountVectorizer
import mlflow

CLUSTERER_FILE = "topic_model"

class TopicClusterer:
    def __init__(self):
        self.model = None

    def load_model(self, path=CLUSTERER_FILE):
        if os.path.exists(path):
            self.model = BERTopic.load(path)
            print("Loaded BERTopic model.")
        else:
            print("No BERTopic model found.")

    def build_and_fit(self, df: pd.DataFrame):
        texts = df["text"].tolist()
        embedding_model = SentenceTransformer("all-MiniLM-L6-v2")
        vectorizer = CountVectorizer(stop_words="english", ngram_range=(1, 2), min_df=2)
        
        self.model = BERTopic(
            embedding_model=embedding_model,
            vectorizer_model=vectorizer,
            min_topic_size=5,
            calculate_probabilities=True,
        )
        
        topics, probs = self.model.fit_transform(texts)
        df["topic_id"] = topics
        
        # Save
        self.model.save(CLUSTERER_FILE, serialization="safetensors", save_ctfidf=True)
        return df

    def predict_topics(self, df: pd.DataFrame) -> pd.DataFrame:
        """Assigns topics to new items based on trained BERTopic."""
        if not self.model:
            self.load_model()
        if not self.model:
            print("Training brand new topic model instead...")
            return self.build_and_fit(df)
            
        texts = df["text"].tolist()
        topics, probs = self.model.transform(texts)
        df["topic_id"] = topics
        return df
