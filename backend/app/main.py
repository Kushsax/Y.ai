"""y.ai XAI API — Main FastAPI Application"""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import time
import logging
from prometheus_client import Counter, Gauge, Histogram
from prometheus_fastapi_instrumentator import Instrumentator

from app.core.config import get_settings

logger = logging.getLogger("y.ai")

# Prometheus custom metrics for endpoint-level observability
YAI_REQUESTS_TOTAL = Counter(
    "yai_requests_total",
    "Total HTTP requests handled by y.ai API",
    ["endpoint", "method", "status"],
)

YAI_REQUEST_DURATION_SECONDS = Histogram(
    "yai_request_duration_seconds",
    "HTTP request duration in seconds for y.ai API",
    ["endpoint", "method"],
)

YAI_INFLIGHT_REQUESTS = Gauge(
    "yai_inflight_requests",
    "In-flight requests currently being served",
    ["endpoint"],
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup / shutdown lifecycle."""
    logger.info("🧠 y.ai XAI API starting up...")
    yield
    logger.info("y.ai XAI API shutting down...")


app = FastAPI(
    title="y.ai — Explainable AI Learning Platform",
    version="1.0.0",
    description="Every prediction decomposed, narrated, and actionable. Powered by EASE + XAI re-ranking.",
    lifespan=lifespan,
)

# ─── Middleware ──────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_timing_header(request, call_next):
    endpoint = request.url.path
    method = request.method

    YAI_INFLIGHT_REQUESTS.labels(endpoint=endpoint).inc()
    start = time.perf_counter()
    try:
        response = await call_next(request)
        elapsed = time.perf_counter() - start

        YAI_REQUESTS_TOTAL.labels(
            endpoint=endpoint,
            method=method,
            status=str(response.status_code),
        ).inc()
        YAI_REQUEST_DURATION_SECONDS.labels(endpoint=endpoint, method=method).observe(elapsed)

        response.headers["X-Process-Time"] = f"{elapsed*1000:.1f}ms"
    finally:
        YAI_INFLIGHT_REQUESTS.labels(endpoint=endpoint).dec()

    return response


# ─── Import and mount routers ───────────────────────────
from app.routers import health, predict, explain, whatif, knowledge, feedback, recommend, compare

app.include_router(health.router, tags=["System"])
app.include_router(predict.router, prefix="/predict", tags=["Prediction"])
app.include_router(explain.router, prefix="/explain", tags=["Explanation"])
app.include_router(whatif.router, prefix="/whatif", tags=["What-If"])
app.include_router(compare.router, prefix="/compare", tags=["Comparison"])
app.include_router(knowledge.router, prefix="/knowledge", tags=["Knowledge Brain"])
app.include_router(feedback.router, prefix="/feedback", tags=["Feedback"])
app.include_router(recommend.router, prefix="/recommend", tags=["Recommendations"])

# Expose default FastAPI + process metrics at /metrics
Instrumentator().instrument(app).expose(app, endpoint="/metrics", include_in_schema=False)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
