import pandas as pd
from src.models.classifier import EduClassifier
import os

def test_mlflow():
    print("🚀 Triggering MLFlow Model Training Pipeline...")
    
    # We will grab a tiny subset of your existing dataset to make the training finish instantly!
    csv_path = "../data-scraper/youtube_edu_dataset.csv"
    if not os.path.exists(csv_path):
        print(f"Cannot find data at {csv_path}. Make sure data-scraper ran successfully.")
        return
        
    print("1. Loading CSV data...")
    df = pd.read_csv(csv_path)
    df = df.sample(min(200, len(df))) # 200 rows max for a quick test
    
    print("2. Initializing EduClassifier...")
    classifier = EduClassifier()
    
    print("3. Starting .train(df) command...")
    classifier.train(df)
    
    print("\n✅ Training Complete!")
    print("Go to http://localhost:5000 in your browser to see your model logged in the MLFlow UI!")

if __name__ == "__main__":
    test_mlflow()
