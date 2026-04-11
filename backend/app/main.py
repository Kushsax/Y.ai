"""LearnOS XAI API — Main FastAPI Application"""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import time
import logging

from app.core.config import get_settings

logger = logging.getLogger("learnos")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup / shutdown lifecycle."""
    logger.info("🧠 LearnOS XAI API starting up...")
    yield
    logger.info("LearnOS XAI API shutting down...")


app = FastAPI(
    title="LearnOS XAI API",
    version="1.0.0",
    description="Explainable AI Learning Platform — every prediction decomposed, narrated, and actionable.",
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
    start = time.perf_counter()
    response = await call_next(request)
    response.headers["X-Process-Time"] = f"{(time.perf_counter() - start)*1000:.1f}ms"
    return response


# ─── Import and mount routers ───────────────────────────
from app.routers import health, predict, explain, whatif, knowledge, feedback

app.include_router(health.router, tags=["System"])
app.include_router(predict.router, prefix="/predict", tags=["Prediction"])
app.include_router(explain.router, prefix="/explain", tags=["Explanation"])
app.include_router(whatif.router, prefix="/whatif", tags=["What-If"])
app.include_router(knowledge.router, prefix="/knowledge", tags=["Knowledge Brain"])
app.include_router(feedback.router, prefix="/feedback", tags=["Feedback"])


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
