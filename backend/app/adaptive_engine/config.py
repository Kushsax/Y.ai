import os

# ── Base Paths ──────────────────────────────────────────────
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
DATA_SCRAPER_DIR = os.path.join(PROJECT_ROOT, "data-scraper")
ADAPTIVE_DIR = os.path.dirname(__file__)
ARTIFACTS_DIR = os.path.join(ADAPTIVE_DIR, "artifacts")

# ── Source Data Files ───────────────────────────────────────
CLUSTERED_TOPICS_CSV = os.path.join(DATA_SCRAPER_DIR, "clustered_topics.csv")
TOPIC_INFO_CSV = os.path.join(DATA_SCRAPER_DIR, "topic_info.csv")
YOUTUBE_EDU_CSV = os.path.join(DATA_SCRAPER_DIR, "youtube_edu_dataset.csv")
YOUTUBE_GRAPH_JSON = os.path.join(PROJECT_ROOT, "frontend", "public", "youtube_graph.json")

# ── Artifact Outputs ────────────────────────────────────────
GRAPH_PICKLE = os.path.join(ARTIFACTS_DIR, "knowledge_graph.gpickle")
NODE_EMBEDDINGS_PKL = os.path.join(ARTIFACTS_DIR, "node_embeddings.pkl")
GRAPH_METRICS_CSV = os.path.join(ARTIFACTS_DIR, "graph_metrics.csv")
SEMANTIC_EMBEDDINGS_NPY = os.path.join(ARTIFACTS_DIR, "semantic_embeddings.npy")
DIFFICULTY_SCORES_CSV = os.path.join(ARTIFACTS_DIR, "difficulty_scores.csv")
USER_INTERACTIONS_CSV = os.path.join(ARTIFACTS_DIR, "user_interactions.csv")
MASTERY_MODEL_PT = os.path.join(ARTIFACTS_DIR, "mastery_model.pt")
VIDEO_ID_MAP_PKL = os.path.join(ARTIFACTS_DIR, "video_id_map.pkl")
TOPIC_ID_MAP_PKL = os.path.join(ARTIFACTS_DIR, "topic_id_map.pkl")

# ── Hyperparameters ─────────────────────────────────────────
# Node2Vec
N2V_DIMENSIONS = 64
N2V_WALK_LENGTH = 30
N2V_NUM_WALKS = 200
N2V_P = 1.0
N2V_Q = 1.0
N2V_WORKERS = 4

# Difficulty
SEMANTIC_WEIGHT = 0.6
STRUCTURAL_WEIGHT = 0.4

# Mastery GRU
GRU_INPUT_DIM = 66   # topic_embed(64) + difficulty(1) + watch_signal(1)
GRU_HIDDEN_DIM = 128
GRU_NUM_LAYERS = 2
GRU_DROPOUT = 0.2
MASTERY_LR = 0.001
MASTERY_EPOCHS = 50
MASTERY_BATCH_SIZE = 32

# Mastery Propagation
PROPAGATION_ALPHA = 0.3   # decay factor for neighbor mastery

# Recommendation
ZPD_LOWER = 0.1   # minimum gap (too easy below this)
ZPD_UPPER = 0.4   # maximum gap (too hard above this)
ZPD_WEIGHT = 0.4
WEAKNESS_WEIGHT = 0.35
PREREQ_WEIGHT = 0.25

# Sentence Embedding Model
SBERT_MODEL = "all-MiniLM-L6-v2"

# Simulation
NUM_SIMULATED_USERS = 500
MAX_INTERACTIONS_PER_USER = 80
MIN_INTERACTIONS_PER_USER = 10

RANDOM_SEED = 42

os.makedirs(ARTIFACTS_DIR, exist_ok=True)
