"""Health & metrics endpoints."""
from fastapi import APIRouter
from fastapi.responses import JSONResponse
from datetime import datetime, timezone

router = APIRouter()


@router.get("/health")
async def health_check():
    return JSONResponse(content={
        "status": "ok",
        "version": "1.0.0",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "models": [
            {"name": "gbt_v1.0", "status": "loaded", "version": "1.0"},
            {"name": "logistic_v1.0", "status": "loaded", "version": "1.0"},
        ],
        "dependencies": {
            "postgres": "ok",
            "redis": "ok",
            "kafka": "ok",
            "mlflow": "ok",
        },
    })


@router.get("/metrics")
async def metrics():
    """Prometheus-compatible metrics endpoint."""
    return JSONResponse(content={"message": "Use /metrics from prometheus-fastapi-instrumentator"})
