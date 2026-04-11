# LearnOS — XAI System Architecture

## Vision

LearnOS is a fully explainable, self-interpreting AI learning platform. Every prediction is decomposed, narrated, and made actionable. The system is designed as a layered SDK so any EdTech platform can bolt on a world-class explainability layer.

---

## High-Level System Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            LEARNER / INSTRUCTOR                             │
│                        (Next.js 14 App Router Frontend)                     │
└───────────────────────────────────┬─────────────────────────────────────────┘
                                    │ HTTPS / WebSocket
                              ┌─────▼──────┐
                              │   Nginx    │  Reverse proxy, TLS termination,
                              │  (nginx)   │  rate limiting, static assets CDN
                              └─────┬──────┘
                                    │
                    ┌───────────────┼───────────────┐
                    │               │               │
             ┌──────▼─────┐  ┌──────▼─────┐  ┌──────▼─────┐
             │  FastAPI   │  │  FastAPI   │  │  FastAPI   │
             │ API Pod 1  │  │ API Pod 2  │  │ API Pod N  │
             │ (Uvicorn)  │  │ (Uvicorn)  │  │ (Uvicorn)  │
             └──────┬─────┘  └────────────┘  └────────────┘
                    │
        ┌───────────┼─────────────────────────────┐
        │           │                             │
   ┌────▼───┐  ┌────▼────────┐          ┌─────────▼───────┐
   │ Redis  │  │   Kafka     │          │   PostgreSQL     │
   │ Cache  │  │  (Event     │          │   (Primary DB)   │
   │ (L1)   │  │  Streaming) │          │   + pgvector     │
   └────────┘  └────┬────────┘          └─────────┬───────┘
                    │                             │
             ┌──────▼──────┐               ┌──────▼──────┐
             │  ML Worker  │               │  TimescaleDB │
             │  (Celery +  │               │  (Time-series│
             │   Flower)   │               │  explanation │
             └──────┬──────┘               │  history)    │
                    │                      └─────────────┘
        ┌───────────┼──────────────────┐
        │           │                  │
   ┌────▼───┐  ┌────▼────┐      ┌──────▼──────┐
   │  SHAP  │  │  LIME   │      │  Causal DAG  │
   │ Engine │  │ Engine  │      │  (DoWhy/     │
   │        │  │         │      │   EconML)    │
   └────────┘  └─────────┘      └─────────────┘
                    │
             ┌──────▼──────┐
             │  LLM Layer  │
             │ (Narration  │
             │  Only via   │
             │  Claude API)│
             └─────────────┘
```

---

## Component Breakdown

### 1. Frontend — Next.js 14 (App Router)

| Module | Purpose |
|---|---|
| `/app/dashboard` | Learner home with predictions + XAI cards |
| `/app/instructor` | Instructor cohort view, risk flags |
| `/app/whatif` | Interactive What-If sandbox |
| `/app/timeline` | Explanation consistency tracker |
| `/app/compare` | Multi-model comparison view |
| `/app/knowledge-brain` | Zettelkasten knowledge graph (YouTube + papers) |

**Tech:** React 18, Tailwind CSS, shadcn/ui, Framer Motion, D3.js (force graph), react-flow (causal DAG), Zustand (state), React Query (server state), Recharts (metrics), Vercel AI SDK (streaming narrations)

---

### 2. API Layer — FastAPI

```
/predict          POST  → Model inference + SHAP
/explain          POST  → Multi-layer explanation
/whatif           POST  → Counterfactual computation
/counterfactual   POST  → Minimal flip detection
/actions          GET   → Prescriptive recommendations
/consistency      GET   → Explanation drift check
/feedback         POST  → Human-in-the-loop signal
/health           GET   → Health check (required by judges)
/metrics          GET   → Prometheus metrics
```

**Tech:** FastAPI 0.110+, Pydantic v2, async endpoints, dependency injection for model registry

---

### 3. Message Queue — Kafka

| Topic | Producers | Consumers |
|---|---|---|
| `prediction.events` | API pods | ML Workers, Consistency Tracker |
| `explanation.computed` | ML Workers | Narration Service, Cache |
| `feedback.signals` | Frontend | Model Refinement Worker |
| `drift.alerts` | Drift Monitor | Alert Service, Frontend WS |

**Why Kafka:** Prediction events fan out to multiple consumers (cache warm-up, drift detection, consistency tracking) simultaneously. Decouples latency-sensitive API from heavy XAI compute.

---

### 4. Caching — Redis

| Key Pattern | TTL | Content |
|---|---|---|
| `pred:{learner_id}:{hash}` | 5m | Raw prediction + probabilities |
| `shap:{learner_id}:{hash}` | 10m | SHAP values array |
| `narration:{explanation_id}` | 30m | LLM-generated narration text |
| `whatif:{session_id}` | 15m | What-if session state |
| `leaderboard:drift` | 1m | Top drifting features |

**Redis Streams** used for real-time What-If updates (push over WebSocket).

---

### 5. Databases

#### PostgreSQL (Primary)
- Learner profiles, feature snapshots, model registry
- `pgvector` extension for semantic similarity in knowledge brain
- Alembic migrations

#### TimescaleDB (Time-series)
- Explanation history (top-3 features per session)
- SHAP value time-series per learner
- Drift detection windows

---

### 6. ML Worker — Celery + Flower

Workers handle:
- SHAP TreeExplainer / KernelExplainer
- LIME tabular explainer
- Counterfactual generation (DiCE)
- Causal DAG inference (DoWhy)
- Model retraining triggers from feedback signals
- Drift detection (PSI, KL divergence on SHAP distributions)

**Flower UI** exposed at `/admin/flower` for queue monitoring.

---

### 7. LLM Narration Layer

**Strict rules:**
- LLM receives ONLY pre-computed explanation objects (SHAP values, feature ranks, counterfactuals, actions)
- LLM NEVER touches raw model weights or intermediate activations
- Prompt templates inject explanation JSON → LLM returns plain-language narration
- Two prompt templates: `LEARNER_NARRATION` (motivational, plain) and `INSTRUCTOR_NARRATION` (technical, confidence-annotated)

---

### 8. Infrastructure

```yaml
# docker-compose.yml structure
services:
  nginx:         # Reverse proxy
  frontend:      # Next.js (prod: static export to CDN)
  api:           # FastAPI × 2 replicas
  worker:        # Celery ML worker × 2
  flower:        # Celery monitoring
  redis:         # Cache + Streams
  kafka:         # Event bus
  zookeeper:     # Kafka coordination
  postgres:      # Primary DB
  timescale:     # Time-series DB
  prometheus:    # Metrics scraping
  grafana:       # Metrics dashboards
  mlflow:        # Model registry + experiment tracking
```

---

### 9. Observability Stack

| Tool | Purpose |
|---|---|
| Prometheus | Scrapes `/metrics` from all FastAPI pods |
| Grafana | Dashboards: latency, SHAP drift, model accuracy |
| MLflow | Experiment tracking, model versioning, artifact storage |
| Sentry | Error tracking (frontend + backend) |
| OpenTelemetry | Distributed tracing across API → Worker → LLM |

---

### 10. Security

- JWT auth (learner / instructor roles)
- API rate limiting via Nginx (100 req/min per IP)
- All PII encrypted at rest (AES-256)
- Explanation audit log (immutable append-only in TimescaleDB)
- Docker secrets for API keys
