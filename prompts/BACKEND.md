# Backend API — FastAPI Specification

## Project Structure

```
backend/
├── app/
│   ├── main.py                    # FastAPI app init, routers, middleware
│   ├── core/
│   │   ├── config.py              # Settings (pydantic-settings)
│   │   ├── security.py            # JWT auth
│   │   └── dependencies.py        # Shared DI (db, model registry, etc.)
│   │
│   ├── models/
│   │   ├── sklearn_gbt.py         # GBT model wrapper
│   │   ├── logistic.py            # Logistic regression
│   │   ├── concept_bottleneck.py  # CBM model
│   │   ├── egnn.py                # Graph neural network
│   │   └── registry.py            # Model registry (MLflow-backed)
│   │
│   ├── xai/
│   │   ├── shap_engine.py         # SHAP computation
│   │   ├── lime_engine.py         # LIME fallback
│   │   ├── counterfactual.py      # DiCE integration
│   │   ├── causal.py              # DoWhy causal DAG
│   │   ├── concepts.py            # Feature → concept aggregation
│   │   ├── consistency.py         # Jaccard tracker
│   │   ├── trust_score.py         # Fidelity + stability + completeness
│   │   └── actions.py             # Prescriptive action generator
│   │
│   ├── narration/
│   │   ├── narrator.py            # LLM narration (explanation → text)
│   │   ├── prompts.py             # Learner + instructor prompt templates
│   │   └── streaming.py           # Streaming response handler
│   │
│   ├── recsys/
│   │   ├── ease.py                # EASE collaborative filtering
│   │   ├── candidate_gen.py       # Multi-source candidate generation
│   │   ├── reranker.py            # XAI-constrained re-ranking
│   │   └── conversational.py      # Multi-turn recommendation
│   │
│   ├── knowledge/
│   │   ├── youtube.py             # YouTube API client
│   │   ├── embedder.py            # Semantic embedding (pgvector)
│   │   ├── zettelkasten.py        # Knowledge node management
│   │   └── graph.py               # Knowledge graph queries
│   │
│   ├── workers/
│   │   ├── celery_app.py          # Celery init
│   │   ├── shap_worker.py         # Async SHAP computation
│   │   ├── drift_worker.py        # Drift monitoring
│   │   └── retrain_worker.py      # Model retraining trigger
│   │
│   ├── routers/
│   │   ├── predict.py             # /predict
│   │   ├── explain.py             # /explain
│   │   ├── whatif.py              # /whatif
│   │   ├── counterfactual.py      # /counterfactual
│   │   ├── actions.py             # /actions
│   │   ├── narrate.py             # /narrate (streaming)
│   │   ├── consistency.py         # /consistency
│   │   ├── feedback.py            # /feedback
│   │   ├── knowledge.py           # /knowledge
│   │   ├── compare.py             # /compare
│   │   └── health.py              # /health, /metrics
│   │
│   └── db/
│       ├── postgres.py            # SQLAlchemy async engine
│       ├── timescale.py           # TimescaleDB queries
│       ├── redis.py               # Redis client
│       └── migrations/            # Alembic migrations
│
├── tests/
├── pyproject.toml
└── Dockerfile
```

---

## API Endpoints (Detailed)

### `POST /predict`

```python
@router.post("/predict", response_model=PredictionResponse)
async def predict(
    request: PredictionRequest,
    model_registry: ModelRegistry = Depends(get_model_registry),
    cache: Redis = Depends(get_redis),
):
    """
    Full prediction pipeline:
    1. Check cache (prediction hash)
    2. Run model inference
    3. Compute SHAP (async via Celery if not cached)
    4. Publish to Kafka prediction.events topic
    5. Return prediction + feature-level explanation
    """
```

**Request:**
```json
{
  "learner_id": "usr_abc123",
  "features": {
    "avg_session_duration_min": 45.2,
    "sessions_last_7_days": 4,
    "quiz_completion_rate": 0.72,
    "avg_quiz_score": 68.5,
    "streak_days": 7,
    "topics_mastered": 23,
    "help_requests_per_session": 2.1,
    "video_rewatch_rate": 0.35,
    "note_taking_frequency": 0.6,
    "peer_interaction_score": 0.4,
    "concept_graph_density": 0.31,
    "knowledge_gap_count": 14,
    "youtube_watch_completion_rate": 0.78,
    "content_diversity_score": 0.55
  },
  "model": "gbt"  // optional, defaults to primary
}
```

**Response:**
```json
{
  "prediction_id": "pred_xyz789",
  "learner_id": "usr_abc123",
  "timestamp": "2025-01-15T10:30:00Z",
  "outputs": {
    "dropout_risk_score": 0.83,
    "next_topic": "Linear Algebra — Eigenvalues",
    "mastery_probability": 0.61,
    "engagement_forecast_7d": 0.44
  },
  "model_metadata": {
    "model_name": "gbt_v2.3",
    "confidence": 0.79,
    "prediction_hash": "sha256:..."
  },
  "explanation": {
    "feature_level": {
      "shap_values": {
        "sessions_last_7_days": -0.28,
        "avg_quiz_score": -0.19,
        "knowledge_gap_count": 0.31,
        "streak_days": -0.15,
        "help_requests_per_session": 0.12
      },
      "top_3_features": ["knowledge_gap_count", "sessions_last_7_days", "avg_quiz_score"],
      "base_value": 0.41,
      "positive_drivers": ["knowledge_gap_count", "help_requests_per_session"],
      "negative_drivers": ["sessions_last_7_days", "avg_quiz_score", "streak_days"]
    },
    "concept_level": {
      "concept_scores": {
        "Study Consistency": -0.43,
        "Knowledge Gaps": 0.38,
        "Knowledge Depth": -0.22,
        "Learning Engagement": -0.11,
        "Social Learning": 0.09
      },
      "dominant_concept": "Study Consistency",
      "concept_ranking": [...]
    },
    "stability_score": 0.82,
    "fidelity_score": 0.91,
    "trust_score": {
      "score": 0.78,
      "label": "High",
      "fidelity": 0.91,
      "stability": 0.82,
      "completeness": 0.76
    }
  }
}
```

---

### `POST /whatif`

```python
@router.post("/whatif")
async def whatif(
    request: WhatIfRequest,  # original features + modified features dict
    session_id: str = Query(...),
):
    """
    Runs ACTUAL model on modified features.
    Computes new SHAP.
    Publishes to Redis Stream for WebSocket push.
    Returns delta comparison.
    """
```

**Key constraint:** Modified features go through `feature_schema.validate(modified)` before model inference. Invalid/out-of-range values rejected with 422.

---

### `POST /counterfactual`

```python
@router.post("/counterfactual", response_model=CounterfactualResponse)
async def generate_counterfactuals(
    request: CounterfactualRequest,
    cf_engine: DiCEEngine = Depends(get_cf_engine),
):
    """
    Generates 3 diverse minimal counterfactuals.
    Enforces immutable features (age, prior_education cannot be changed).
    Each CF includes human_readable field.
    """
```

---

### `GET /narrate` (SSE Streaming)

```python
@router.get("/narrate")
async def narrate(
    explanation_id: str,
    audience: Literal["learner", "instructor"],
):
    """
    Streams LLM narration token by token.
    Input: explanation_id → fetches pre-computed explanation from cache
    LLM NEVER sees raw features, only explanation JSON
    Uses Server-Sent Events
    """
    async def generate():
        explanation = await cache.get(f"explanation:{explanation_id}")
        prompt = get_prompt(audience, explanation)
        
        async with anthropic_client.stream(...) as stream:
            async for text in stream.text_stream:
                yield f"data: {text}\n\n"
    
    return StreamingResponse(generate(), media_type="text/event-stream")
```

---

### `POST /feedback`

```python
@router.post("/feedback")
async def submit_feedback(request: FeedbackRequest):
    """
    Stores: learner_id, explanation_id, rating (1-5), correction text
    Publishes to Kafka: feedback.signals
    Celery worker picks up and queues for model refinement
    Returns: feedback_id for tracking
    """
```

---

### `GET /health`

```json
{
  "status": "ok",
  "version": "1.0.0",
  "timestamp": "2025-01-15T10:30:00Z",
  "models": [
    {"name": "gbt_v2.3", "status": "loaded", "version": "2.3"},
    {"name": "logistic_v1.1", "status": "loaded", "version": "1.1"}
  ],
  "dependencies": {
    "postgres": "ok",
    "redis": "ok",
    "kafka": "ok"
  }
}
```

---

## Middleware Stack

```python
app = FastAPI(title="LearnOS XAI API", version="1.0.0")

# 1. CORS
app.add_middleware(CORSMiddleware, allow_origins=["*"])

# 2. Request ID (for distributed tracing)
app.add_middleware(RequestIDMiddleware)

# 3. Prometheus metrics
Instrumentator().instrument(app).expose(app, endpoint="/metrics")

# 4. Rate limiting (per JWT claim)
app.add_middleware(RateLimitMiddleware, limit=100, window=60)

# 5. OpenTelemetry tracing
FastAPIInstrumentor.instrument_app(app, tracer_provider=tracer)
```

---

## Database Schemas

### PostgreSQL

```sql
-- Learner profiles
CREATE TABLE learners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    role TEXT CHECK (role IN ('learner', 'instructor')) DEFAULT 'learner',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Feature snapshots (each prediction request stores features)
CREATE TABLE feature_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    learner_id UUID REFERENCES learners(id),
    features JSONB NOT NULL,
    captured_at TIMESTAMPTZ DEFAULT now()
);

-- Knowledge nodes (Zettelkasten)
CREATE TABLE knowledge_nodes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    learner_id UUID REFERENCES learners(id),
    concept TEXT NOT NULL,
    domain TEXT,
    mastery FLOAT DEFAULT 0.0,
    embedding vector(1536),  -- pgvector
    sources JSONB DEFAULT '[]',
    backlinks UUID[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX ON knowledge_nodes USING ivfflat (embedding vector_cosine_ops);

-- Feedback signals
CREATE TABLE feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    learner_id UUID REFERENCES learners(id),
    explanation_id TEXT NOT NULL,
    rating INT CHECK (rating BETWEEN 1 AND 5),
    correction_text TEXT,
    acted_on_recommendation BOOLEAN,
    submitted_at TIMESTAMPTZ DEFAULT now()
);
```

### TimescaleDB

```sql
-- Explanation history (time-series)
CREATE TABLE explanation_history (
    learner_id UUID NOT NULL,
    prediction_id TEXT NOT NULL,
    top_3_features TEXT[3] NOT NULL,
    shap_values JSONB,
    consistency_score FLOAT,
    is_flagged BOOLEAN DEFAULT false,
    recorded_at TIMESTAMPTZ NOT NULL
);
SELECT create_hypertable('explanation_history', 'recorded_at');
CREATE INDEX ON explanation_history (learner_id, recorded_at DESC);

-- SHAP distribution snapshots (for drift detection)
CREATE TABLE shap_distributions (
    feature_name TEXT NOT NULL,
    mean_shap FLOAT,
    std_shap FLOAT,
    p10 FLOAT, p50 FLOAT, p90 FLOAT,
    sample_count INT,
    window_start TIMESTAMPTZ NOT NULL
);
SELECT create_hypertable('shap_distributions', 'window_start');
```
