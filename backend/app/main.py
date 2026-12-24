from fastapi import APIRouter, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

import app.core.models  # noqa: F401  # Register all Member 3 ORM models on Base.metadata
from app.core.database import engine
from app.core.errors import register_exception_handlers

app = FastAPI(title="Rakshak Backend API", version="1.0.0")
register_exception_handlers(app)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api_v1_router = APIRouter(prefix="/api/v1")

# Members 3 & 4 register their module routers on api_v1_router below.
app.include_router(api_v1_router)


@app.get("/health", tags=["Health"])
def health_check() -> dict[str, str]:
    """Check that the API can reach its database."""
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Database unavailable") from None
    return {"status": "ok"}
