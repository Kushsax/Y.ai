# YAI — Why AI

> Explainable AI SDK + Platform

## Documentation

- Full SDK + project runbook: `SDK_DOCUMENTATION.md`
- Nextra docs site: `apps/docs` (run with `pnpm dev:docs`, opens on `http://localhost:3200`)

Every prediction from any model must answer:

1. **What happened?** — prediction result with confidence
2. **Why did it happen?** — SHAP feature-level attribution
3. **How reliable is this explanation?** — trust score (fidelity / stability / completeness)
4. **What minimal changes would flip the result?** — DiCE counterfactuals
5. **What should the user do next?** — dynamic, model-derived action recommendations
6. **Has the reasoning changed over time?** — explanation consistency timeline

---

## Architecture

```
yai/
├── packages/
│   ├── yai-core/            SDK facade, model registry, trust scoring, stores
│   ├── yai-shap/            SHAP engine (calls Python sidecar)
│   ├── yai-counterfactual/  DiCE-based counterfactual engine
│   ├── yai-causal/          DoWhy causal DAG + do-calculus
│   ├── yai-analytics/       Pluggable event tracking
│   ├── yai-visual/          Attention visualization (BERTViz-inspired)
│   ├── yai-react/           React component library
│   ├── yai-adapters-sklearn/
│   ├── yai-adapters-xgboost/
│   └── yai-adapters-pytorch/
├── apps/
│   └── api/                 Fastify API server (SDK-backed)
├── python-engines/          FastAPI sidecar (SHAP, DiCE, DoWhy)
└── turbo.json
```

The existing `frontend/` app consumes the API directly.

## Quick Start

### 1. Install monorepo dependencies

```bash
cd yai && pnpm install
```

### 2. Start the Python XAI sidecar

```bash
cd yai/python-engines
pip install -r requirements.txt
python server.py
# → http://localhost:8100
```

### 3. Start the API server

```bash
cd yai && pnpm dev:api
# → http://localhost:3100
```

### 4. Start the frontend

```bash
cd frontend && pnpm dev
# → http://localhost:3000
```

## SDK Usage

```typescript
import { yai } from '@yai/core';
import { createSklearnModel } from '@yai/adapters-sklearn';

// Register a model
const model = createSklearnModel({
  modelId: 'dropout-risk',
  modelName: 'Student Dropout Risk',
  pythonEngineUrl: 'http://localhost:8100',
  features: [...],
  targetName: 'dropout_risk',
});
yai.registerModel(model);

// Predict + explain
const prediction = await yai.predict('dropout-risk', input);
const explanation = await yai.explain('dropout-risk', input, userId);

// Dynamic recommendations (model-derived, not hardcoded)
const actions = await yai.recommend('dropout-risk', input);

// Explanation consistency tracking
const timeline = yai.timeline(userId);

// Trust score
const trust = yai.trustScore(explanation);
// → { score: 0.82, label: 'High', fidelity: 0.94, stability: 0.77, completeness: 0.88 }
```

## API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/api/predict` | POST | Predict + explain |
| `/api/explain` | POST | Full SHAP explanation with trust score |
| `/api/counterfactual` | POST | DiCE counterfactuals |
| `/api/recommend` | POST | Dynamic action recommendations |
| `/api/timeline/:userId` | GET | Explanation consistency timeline |
| `/api/feedback` | POST/GET | Human-in-the-loop feedback |
| `/api/causal/dag` | GET | Causal DAG |
| `/api/causal/effect` | POST | Causal effect estimation |
| `/api/causal/whatif` | POST | What-if intervention analysis |
| `/api/attention` | POST | Attention visualization data |
| `/api/health` | GET | Health check |

## Dashboard Pages

| Page | Path | Source |
|---|---|---|
| Main Dashboard | `/dashboard` | prediction + SHAP + trust + dynamic recommendations |
| Attention | `/dashboard/attention` | BERTViz multi-head attention visualization |
| Timeline | `/dashboard/timeline` | Explanation consistency tracking |
| Causal DAG | `/dashboard/causal` | Interactive causal graph |
| What-If | `/dashboard/whatif` | Causal intervention sandbox |
| Feedback | `/dashboard/feedback` | Human-in-the-loop ratings |
