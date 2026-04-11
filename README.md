# y.ai Platform (LearnOS)

Comprehensive full-stack learning intelligence platform with personalized recommendations, knowledge graph exploration, adaptive engine insights, and explainable ML.

This repository combines:
- Frontend dashboards in Next.js (`frontend/`)
- Authentication microservice in Node.js (`auth/`)
- FastAPI backend APIs and async workers (`backend/`)
- ML training and pipeline modules (`ml/` and `backend/app/ml_pipeline/`)
- Data scraping and topic graph artifacts (`data-scraper/`)
- Infra as code (`docker-compose.yml`, `k8s/`, `monitoring/`, `nginx/`)

## 1. High-Level Architecture

Core runtime topology:
- `frontend` (Next.js): user UI for dashboard, recommendations, knowledge brain, topic ranking, adaptive engine, what-if, compare
- `auth` (Node/Express): Google OAuth + YouTube data ingestion endpoints
- `api` (FastAPI): model-serving and xAI endpoints
- `worker` (Celery): background compute queues for SHAP/counterfactual/drift/retrain tasks
- `postgres` + `timescale`: primary relational + telemetry/time-series stores
- `redis`: cache and broker
- `kafka` + `zookeeper`: event streaming backbone
- `mlflow`: experiment/model tracking
- `nginx`: reverse proxy ingress for frontend/api

Defined in `docker-compose.yml` with production-oriented service wiring.

## 2. Repository Map

Top-level directories:
- `auth/`: OAuth server, YouTube data aggregation, route/controller/service split
- `backend/`: FastAPI app, routers, recsys, xai, workers, DB init scripts
- `frontend/`: Next.js app router UI, dashboard pages, shared components, static JSON data files
- `ml/`: standalone ML code and pipeline modules
- `data-scraper/`: topic extraction/clustering assets and local MLflow runs
- `k8s/`: Kubernetes manifests (namespace, secrets, deployments, statefulsets, ingress)
- `monitoring/`: Prometheus + Grafana datasource/dashboard config
- `nginx/`: proxy config and cert mount points

Important files:
- `docker-compose.yml`: local full-stack orchestration
- `FINAL_CHECKLIST.md`: planned scope checklist
- `FINAL_STATUS_CHECKLIST.md`: implemented status summary

## 3. Frontend Architecture (`frontend/`)

Tech stack:
- Next.js app router
- React client-heavy dashboards
- Tailwind + custom inline style system

Key pages:
- `src/app/page.tsx`: landing page
- `src/app/login/page.tsx`: login page
- `src/app/dashboard/page.tsx`: primary dashboard
- `src/app/dashboard/recommendations/page.tsx`: recommendation engine + xAI signal breakdown
- `src/app/dashboard/knowledge-brain/page.tsx`: interactive graph canvas with filtering/search
- `src/app/dashboard/adaptive-engine/page.tsx`: adaptive module metrics
- `src/app/dashboard/ml-models/page.tsx`: model registry and performance cards
- `src/app/dashboard/topic-ranking/page.tsx`: topic ranking and weighting views

Frontend data files:
- `public/youtube_graph.json`
- `public/youtube_recommendations.json`
- `public/dashboard_metrics.json`
- `public/adaptive_engine_data.json`
- `public/ml_models_overview.json`
- `public/topic_ranking_results.json`

## 4. Auth Service (`auth/`)

Node.js + Express service structure:
- `server.js`: service bootstrap
- `routes/authRoutes.js`, `routes/youtubeRoutes.js`
- `controllers/authController.js`, `controllers/youtubeController.js`
- `services/youtubeService.js`

Primary responsibility:
- Google OAuth login flow
- YouTube account data retrieval
- Serialization to local data artifacts (for downstream ML pipelines)

Primary data artifact:
- `auth/youtube_all_data.json`

## 5. Backend API (`backend/`)

FastAPI code layout:
- `app/main.py`: app startup and route mounting
- `app/routers/`: endpoint modules
  - `health.py`, `predict.py`, `recommend.py`, `explain.py`, `feedback.py`, `knowledge.py`, `whatif.py`
- `app/core/`: config/security primitives
- `app/recsys/engine.py`: recommendation logic
- `app/xai/`: explainability modules
  - `causal.py`
  - `shap_engine.py`
  - `counterfactual.py`
- `app/workers/`: Celery app and task definitions

DB initialization:
- `backend/db/init.sql`
- `backend/db/timescale_init.sql`

## 6. ML and Data Science Flow

### 6.1 Ingestion and Processing
- Source: `auth/youtube_all_data.json`
- Pipeline scripts parse watch metadata and derive educational-topic signals
- Topic clustering and graph build outputs are exported for frontend consumption

### 6.2 Model Families Present in Repo

From integrated docs/checklists and code modules, current model ecosystem includes:
- Educational classifier (`ml/edu_classifier.joblib`)
- Recommendation pipeline scoring models
- Dropout and burnout classifiers (Gradient Boosting and baseline comparisons)
- SHAP explainers for feature attribution
- Counterfactual generation logic
- Topic ranking and adaptive engine artifacts under backend pipeline outputs

### 6.3 Adaptive Engine Pipeline

Pipeline stages reflected across `backend/app/adaptive_engine/`:
- Graph embeddings
- Difficulty estimation
- Mastery modeling
- Mastery propagation
- Recommendation generation

Typical outputs include:
- difficulty scores
- graph metrics
- embedding artifacts
- recommendation JSON exports for dashboard rendering

### 6.4 Explainability

xAI surfaces include:
- feature attribution bars and weighted signal decomposition on recommendations
- causal reasoning stubs/implementations in xAI module
- counterfactual scenario support for what-if pages

## 7. Infra and Deployment

### 7.1 Docker Compose

`docker-compose.yml` defines:
- nginx, frontend, auth, api
- worker, flower
- redis, kafka, zookeeper
- postgres (pgvector), timescale

### 7.2 Kubernetes

Manifests in `k8s/`:
- `namespace.yaml`
- `secrets.yaml`
- `deployments.yaml`
- `statefulsets.yaml`
- `nginx-ingress.yaml`

### 7.3 Monitoring

`monitoring/` provides:
- `prometheus.yml`
- Grafana provisioning files and model health dashboard JSON

## 8. Local Development Setup

Prerequisites:
- Node.js 18+
- Python 3.10+ (project currently runs in local virtual env in your workspace)
- pnpm/npm
- Docker Desktop (for compose path)

### Quick start (frontend + auth only)
1. `cd auth`
2. `pnpm install`
3. `pnpm start`
4. In another terminal: `cd frontend`
5. `pnpm install`
6. `pnpm dev`

### Full stack (compose)
1. Create root `.env` with required secrets
2. `docker-compose up --build`

## 9. Current Product Surfaces

User-facing modules currently present:
- Landing + Login
- Dashboard metrics
- Recommendations with multi-signal xAI breakdown
- Knowledge Brain graph exploration
- ML Models registry page
- Adaptive Engine summary
- Topic ranking and comparative panels

## 10. Data and Artifact Paths

Important paths to know:
- Auth raw data: `auth/youtube_all_data.json`
- Frontend graph data: `frontend/public/youtube_graph.json`
- Frontend recommendation data: `frontend/public/youtube_recommendations.json`
- Adaptive data: `frontend/public/adaptive_engine_data.json`
- Model overview: `frontend/public/ml_models_overview.json`

## 11. Notes and Status

Project tracking files:
- `FINAL_CHECKLIST.md`
- `FINAL_STATUS_CHECKLIST.md`
- `ML_PIPELINE_TRACKER.md`

These files show both implemented and pending work items. The repository contains both production-style infra and active experimental ML workflows.

## 12. Security and Compliance

- OAuth and API keys should be provided only through env variables and secret stores.
- Do not commit real credentials.
- Review data handling against YouTube API Terms and your local privacy requirements before production use.

---

If you want, next I can also generate:
- a dedicated `ARCHITECTURE.md` with sequence diagrams,
- a `RUNBOOK.md` for production ops,
- and per-service READMEs (`auth/README.md`, `backend/README.md`, `frontend/README.md`) aligned to this root document.
