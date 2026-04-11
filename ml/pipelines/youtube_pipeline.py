import json
import os
import sys
import pandas as pd

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from src.models.classifier import EduClassifier
from src.models.topic_clusterer import TopicClusterer
from src.graph.zettelkasten_builder import ZettelkastenBuilder

AUTH_JSON_PATH = "../auth/youtube_all_data.json"
OUTPUT_GRAPH_JSON = "knowledge_graph.json"

def run_pipeline():
    print("--- 🚀 LearnOS Youtube MLOps Pipeline ---")
    
    # 1. Ingest Data
    print(f"1. Loading user YouTube records from {AUTH_JSON_PATH}...")
    if not os.path.exists(AUTH_JSON_PATH):
        print(f"Error: Could not find {AUTH_JSON_PATH}. Ensure the auth server has generated it.")
        return
        
    with open(AUTH_JSON_PATH, 'r') as f:
        auth_data = json.load(f)
        
    # the auth json might be structured deeply depending on how controller saved it.
    # Assuming videos are within playlists, liked, etc. Let's flatten all videos.
    videos = []
    
    if "liked" in auth_data and "items" in auth_data["liked"]:
        for item in auth_data["liked"]["items"]:
            vid = item.get("snippet", {})
            videos.append({
                "id": item.get("id"),
                "title": vid.get("title", ""),
                "description": vid.get("description", ""),
                "source": "liked"
            })
            
    # Add other sources if needed...
    if not videos:
        print("No valid videos found in JSON payload! Please fetch them via Next.js UI using your OAuth login.")
        return
        
    df = pd.DataFrame(videos)
    print(f"-> Extracted {len(df)} total videos.")
    
    # 2. Clean & Classify
    print("\n2. Filtering for Educational Content via Classifier...")
    classifier = EduClassifier()
    df_clean = classifier.filter_educational(df)
    print(f"-> Kept {len(df_clean)} educational videos (Dropped {len(df) - len(df_clean)}).")
    
    if df_clean.empty:
        print("Pipeline aborted early. No educational videos found.")
        return

    # 3. Cluster into Topics
    print("\n3. Clustering semantics via BERTopic Engine...")
    clusterer = TopicClusterer()
    df_clustered = clusterer.predict_topics(df_clean)
    
    # 4. Generate Knowledge Brain Graph
    print("\n4. Generating Zettelkasten Network Graph...")
    from src.graph.zettelkasten_builder import ZettelkastenBuilder
    builder = ZettelkastenBuilder()
    builder.build_from_topics(df_clustered)
    
    # Export explicitly to the frontend dir so Next.js can read it!
    front_end_target = "../frontend/public/youtube_graph.json"
    builder.export_force_graph_json(front_end_target)
    print(f"Pipeline Execution Complete. Payload safely exported to {front_end_target}.")

if __name__ == "__main__":
    run_pipeline()
