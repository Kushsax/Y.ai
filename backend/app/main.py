from fastapi import FastAPI
from fastapi.responses import JSONResponse

app = FastAPI(title="LearnOS XAI API", version="1.0.0")

@app.get("/health")
async def health_check():
    return JSONResponse(
        content={
            "status": "ok",
            "version": "1.0.0",
            "models": [],
            "dependencies": {
                "postgres": "ok",
                "redis": "ok",
                "kafka": "ok"
            }
        }
    )

@app.post("/predict")
async def predict_mock():
    # Placeholder for Stage 1
    return {"message": "Predict endpoint scaffolding"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
