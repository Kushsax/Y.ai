# Agile Plan — LearnOS Hackathon Execution

## Philosophy: Ship Working Software in Stages

Each stage is independently demoable and judges can evaluate it.
We never have "half-finished" work — every commit is a running system.

---

## Stage 0 — Scaffold (Hour 0–1)

**Goal:** Running stack, judges can hit `/health`

### Tasks
- [ ] `docker-compose up` with: FastAPI, Redis, PostgreSQL, Next.js
- [ ] `GET /health` returns `{"status": "ok", "models": [], "version": "0.1.0"}`
- [ ] Next.js app loads with empty dashboard shell
- [ ] Nginx routes `/api` → FastAPI, `/` → Next.js
- [ ] Environment vars, secrets configured

### Acceptance Criteria
- `curl https://your-url.com/health` returns 200
- No 500 errors in logs
- Frontend loads without white screen

---

## Stage 1 — MVP Core: Prediction + SHAP (Hour 1–4)

**Goal:** End-to-end prediction with feature-level explanation visible in UI

### Backend
- [ ] `POST /predict` — mock LearnerFeatures → GBT prediction
- [ ] SHAP TreeExplainer integrated
- [ ] Feature-level explanation computed + returned
- [ ] Redis caching on prediction hash
- [ ] Pydantic schemas for all request/response types

### Frontend
- [ ] Prediction card renders risk score + confidence
- [ ] SHAP waterfall bar chart (static, no animation yet)
- [ ] Top-3 features listed

### Data
- [ ] 500-row synthetic learner dataset generated (faker + realistic distributions)
- [ ] GBT model trained and serialized to `model.pkl`
- [ ] SHAP background dataset saved

### Acceptance Criteria
- `POST /predict` with sample payload → returns SHAP values in < 1s
- Frontend shows waterfall chart with correct feature ordering

---

## Stage 2 — Multi-Layer Explanation (Hour 4–7)

**Goal:** All three explanation layers visible and interactive

### Backend
- [ ] Concept-level aggregation (feature → concept taxonomy)
- [ ] Prediction-level summary text (non-LLM, template-based)
- [ ] Stability indicator computed
- [ ] Fidelity score computed (LIME local accuracy)
- [ ] Trust score composite

### Frontend
- [ ] Concept radar chart (recharts)
- [ ] Three-layer tabs: Prediction / Feature / Concept
- [ ] Trust score gauge component
- [ ] Stability badge ("Stable" / "Unstable" indicator)
- [ ] Audience toggle (learner/instructor) — switches all text

### Acceptance Criteria
- Three explanation layers visible in UI
- Toggling audience changes description verbosity
- Trust score displayed with components

---

## Stage 3 — LLM Narration + Dual Audience (Hour 7–9)

**Goal:** Streaming narration, genuine audience differentiation

### Backend
- [ ] `POST /narrate` — takes pre-computed explanation JSON
- [ ] Two prompt templates (LEARNER / INSTRUCTOR)
- [ ] Streams Claude API response
- [ ] LLM never sees raw features — only explanation object
- [ ] Narrator endpoint validated: if explanation empty → refuse

### Frontend
- [ ] `useCompletion` hook for streaming
- [ ] Typing animation on narration
- [ ] Learner view: motivational, plain language, emoji
- [ ] Instructor view: feature names, confidence %, stability score
- [ ] Audience toggle updates narration in real-time (re-fetches)

### Acceptance Criteria
- Two clearly distinct explanation voices
- Streaming visible (not all-at-once)
- LLM prompt contains ONLY explanation object, never raw input

---

## Stage 4 — What-If + Counterfactuals (Hour 9–13)

**Goal:** Interactive mutation, real model, counterfactual cards

### Backend
- [ ] `POST /whatif` — full model inference on modified features
- [ ] DiCE counterfactual generation (3 minimal flips)
- [ ] Human-readable counterfactual rendering
- [ ] WebSocket endpoint for real-time updates
- [ ] Mutable vs immutable feature list enforced

### Frontend
- [ ] What-If page: two-column original vs modified
- [ ] Feature sliders (range inputs) for all numeric features
- [ ] Debounced API calls (300ms)
- [ ] Delta badges on changed metrics
- [ ] Counterfactual cards: 3 cards, each showing changed features + flip message
- [ ] SHAP waterfall updates on modification

### Acceptance Criteria
- Moving a slider updates prediction within 400ms
- Three counterfactual cards shown with human-readable text
- Changes go through actual model, not heuristic

---

## Stage 5 — Consistency Tracking + Actions (Hour 13–16)

**Goal:** Explanation timeline, prescriptive recommendations

### Backend
- [ ] `explanation_history` table in TimescaleDB
- [ ] Top-3 features stored per session
- [ ] Jaccard consistency check
- [ ] Inconsistency flag logic
- [ ] `GET /actions` — derives prioritized actions from CF paths

### Frontend
- [ ] Timeline page: Recharts line chart of top-3 features over sessions
- [ ] Inconsistency flag banner (red warning)
- [ ] Action list: ranked 1–5, each with impact badge
- [ ] Impact estimates shown as percentage improvement

### Acceptance Criteria
- Timeline shows at least 5 historical sessions
- Inconsistency correctly detected in test scenario
- Actions dynamically derived, not hardcoded

---

## Stage 6 — Brownie Points Sprint (Hour 16–21)

Pick in order of implementation speed:

### 6a. Multi-Model Comparison (3h)
- Run GBT + Logistic Regression + Concept Bottleneck in parallel
- `/compare` endpoint
- Side-by-side comparison UI
- Disagreement highlighting

### 6b. Causal DAG (3h)
- DoWhy causal structure learning on synthetic data
- Causal vs correlational edge annotation
- react-flow DAG visualization
- `do(X)` effect display

### 6c. Knowledge Brain / YouTube API (4h)
- YouTube Data API v3 integration
- Chrome extension (basic) for video capture
- D3 force graph of knowledge nodes
- pgvector semantic similarity edges

### 6d. Human-in-the-Loop Feedback (2h)
- Feedback widget (rating + text correction)
- `POST /feedback` stores signal
- Celery worker queues model fine-tune trigger
- Feedback analytics in instructor view

### 6e. Drift Monitoring (2h)
- PSI computation on SHAP distributions
- Grafana dashboard for drift visualization
- Kafka alert publishing on drift threshold breach

---

## Stage 7 — SDK + Docs (Hour 21–23)

### SDK Package (`learnos-xai` on PyPI)

```python
# Installable: pip install learnos-xai

from learnos_xai import XAIWrapper, ExplanationConfig

wrapper = XAIWrapper(
    model=your_sklearn_model,
    feature_names=FEATURE_NAMES,
    concept_map=YOUR_CONCEPT_MAP,
    background_data=X_background,
)

result = wrapper.explain(instance)
# Returns: MultiLayerExplanation with SHAP, concepts, CFs, actions, trust score
```

### Nextra Docs Site

- Install Nextra 3 in `/packages/docs`
- Pages: Quick Start, API Reference, Concepts, Examples
- Code playground with live API calls
- Hosted at `/docs` route

### Acceptance Criteria
- `pip install learnos-xai` works from PyPI or local wheel
- Nextra docs loads at `/docs`
- Quick Start page has a working code example

---

## Stage 8 — Polish + Demo Prep (Hour 23–24)

- [ ] Demo script written (3–5 minutes, all 7 MVP components covered)
- [ ] Seed database with compelling example learner (showing risk flip)
- [ ] Error states handled gracefully
- [ ] Mobile responsive check
- [ ] `/health` and `/predict` confirmed live
- [ ] Pitch deck outline ready (see PITCH.md)

---

## Team Roles (4-person team)

| Role | Responsibilities | Primary Files |
|---|---|---|
| ML Engineer | Model training, SHAP, DiCE, causal DAG | `XAI_ENGINE.md`, `RECSYS_ML.md` |
| Backend Engineer | FastAPI, Kafka, Redis, Celery | `ARCH.md`, `BACKEND.md` |
| Frontend Engineer | Next.js, D3, What-If UI, Knowledge Brain | `FRONTEND.md` |
| Full-Stack / Infra | Docker, Nginx, SDK, docs, demo prep | `INFRA.md`, `SDK.md` |

---

## Risk Register

| Risk | Mitigation |
|---|---|
| DiCE slow on complex model | Pre-compute CFs for common learner profiles; serve from cache |
| YouTube API quota | Use mock data for demo; real integration in background |
| LLM latency > 2s | Stream + show loading state; pre-warm common learner types |
| EGNN training time | Use pre-trained weights; EGNN is brownie point, not MVP |
| Docker build time | Build images in parallel; use layer caching |
