# YAI SDK Documentation

This document explains how to access, run, and integrate the YAI SDK and related services in this repository.

## 1. What Is In This SDK

YAI is a monorepo under `yai/` with:

- TypeScript SDK packages in `yai/packages/*`
- API app in `yai/apps/api`
- Python XAI sidecar in `yai/python-engines`

Core package groups:

- `@yai/core`: SDK facade, model registry, trust scoring, timeline/feedback stores
- `@yai/shap`: SHAP integration wrapper
- `@yai/counterfactual`: counterfactual generation helpers
- `@yai/causal`: causal DAG/effect/what-if utilities
- `@yai/analytics`: event tracker abstraction
- `@yai/visual`: attention/feature visualization helpers
- `@yai/adapters-*`: model adapters (sklearn/xgboost/pytorch)

## 2. Ports And Endpoints

Default local ports:

- Frontend (Next.js): `http://localhost:3000`
- YAI API (`@yai/api`): `http://localhost:3100`
- Python sidecar (SHAP/DiCE/DoWhy): `http://localhost:8100`
- Auth service: `http://localhost:5005`
- Backend FastAPI (project backend): `http://localhost:8000`

YAI API endpoints (from `yai/apps/api/src/server.ts`):

- `GET /api/health`
- `POST /api/predict`
- `POST /api/explain`
- `POST /api/counterfactual`
- `POST /api/recommend`
- `GET /api/timeline/:userId`
- `POST /api/feedback`
- `GET /api/feedback`
- `GET /api/causal/dag`
- `POST /api/causal/effect`
- `POST /api/causal/whatif`
- `POST /api/attention`
- `GET /api/models`

## 3. Prerequisites

Install these first:

- Node.js 18+
- pnpm 9+
- Python 3.11+ for project backend
- Python 3.12+ recommended for `yai/python-engines` (`pyproject.toml` says `>=3.12`)

If you already use one Python venv for everything, keep versions consistent to avoid dependency conflicts.

## 4. Run YAI SDK Stack (Recommended)

From PowerShell:

```powershell
cd D:\UntrainedModels\yai
pnpm install
```

Start Python sidecar:

```powershell
cd D:\UntrainedModels\yai\python-engines
pip install -r requirements.txt
python server.py
```

Start YAI API:

```powershell
cd D:\UntrainedModels\yai
pnpm dev:api
```

Or start both sidecar + API together:

```powershell
cd D:\UntrainedModels\yai
pnpm dev
```

Health checks:

```powershell
curl http://localhost:8100/health
curl http://localhost:3100/api/health
```

## 5. Run Full Product (Frontend + Services)

### 5.1 Frontend

```powershell
cd D:\UntrainedModels\frontend
pnpm install
pnpm dev
```

### 5.2 Auth service

```powershell
cd D:\UntrainedModels\auth
pnpm install
pnpm start
```

### 5.3 Project backend FastAPI (optional when using YAI API only)

Use your backend environment and run app entrypoint:

```powershell
cd D:\UntrainedModels\backend
uv run app/main.py
```

If `uv` is unavailable, run with uvicorn:

```powershell
cd D:\UntrainedModels\backend
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

## 6. Environment Variables

Useful variables:

- `YAI_API_PORT` (default: `3100`)
- `YAI_PYTHON_URL` (default: `http://localhost:8100`)
- `NEXT_PUBLIC_YAI_API_URL` (frontend `src/lib/yai-api.ts`, default: `http://localhost:3100`)
- `NEXT_PUBLIC_BACKEND_API_URL` (used by compare page fallback in frontend)

Frontend `.env.local` example:

```env
NEXT_PUBLIC_YAI_API_URL=http://localhost:3100
NEXT_PUBLIC_BACKEND_API_URL=http://localhost:8000
```

## 7. Quick API Smoke Tests

Predict:

```powershell
curl -X POST http://localhost:3100/api/predict `
  -H "Content-Type: application/json" `
  -d "{\"modelId\":\"dropout-risk\",\"input\":{\"sessions_last_7_days\":4,\"avg_quiz_score\":68,\"knowledge_gap_count\":14}}"
```

Explain:

```powershell
curl -X POST http://localhost:3100/api/explain `
  -H "Content-Type: application/json" `
  -d "{\"modelId\":\"dropout-risk\",\"userId\":\"demo-user\"}"
```

Counterfactual:

```powershell
curl -X POST http://localhost:3100/api/counterfactual `
  -H "Content-Type: application/json" `
  -d "{\"modelId\":\"dropout-risk\"}"
```

## 8. Use SDK In Code

Minimal usage:

```ts
import { yai } from '@yai/core';
import { createSklearnModel } from '@yai/adapters-sklearn';

yai.configure({
  pythonEngineUrl: 'http://localhost:8100',
  analyticsBackend: 'console',
  storeType: 'memory',
});

const model = createSklearnModel({
  modelId: 'dropout-risk',
  modelName: 'Student Dropout Risk',
  pythonEngineUrl: 'http://localhost:8100',
  features: [],
  targetName: 'dropout_risk',
});

yai.registerModel(model);

const prediction = await yai.predict('dropout-risk', {});
const explanation = await yai.explain('dropout-risk', {}, 'demo-user');
const recs = await yai.recommend('dropout-risk', {});
```

## 9. Troubleshooting

### Compare API failed (404)

- Ensure backend compare router is mounted (`/compare/`)
- Or point frontend to YAI API routes (`/api/*`) via `NEXT_PUBLIC_YAI_API_URL`

### Connection refused on `:8000` or `:3100`

- Service is not running on that port
- Start missing process and retry health checks

### Python dependency issues

- `yai/python-engines` and `backend` can require different dependency versions
- Prefer separate venvs if conflicts appear

### Build/type-check sanity

```powershell
cd D:\UntrainedModels\frontend
npx tsc --noEmit
```

## 10. Docker/Infra Path

For full containerized system, use root compose file:

```powershell
cd D:\UntrainedModels
docker-compose up --build
```

This brings up frontend, auth, api, worker, redis, kafka, postgres, timescale, mlflow, prometheus, and grafana.

## 11. What To Demo In 3-5 Minutes

Suggested demo order:

1. `GET /api/health`
2. Predict + explain from same input
3. What-if or counterfactual output
4. Timeline consistency view
5. Instructor compare view (multi-model divergence)

This sequence proves Prediction -> Explanation -> Diagnosis -> Prescription flow clearly.
