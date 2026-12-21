from fastapi import APIRouter, FastAPI

app = FastAPI(title="Rakshak AI Service", version="0.0.0")

ai_v1_router = APIRouter(prefix="/ai/v1")

# Member 5 registers assess-risk, predict-escalation, and recommend-resources on ai_v1_router.
app.include_router(ai_v1_router)


@app.get("/health", tags=["Health"])
def health_check() -> dict[str, str]:
    """Liveness and model version check endpoint."""
    return {"status": "ok", "model_version": "0.0.0"}
