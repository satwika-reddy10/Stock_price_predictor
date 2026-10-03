"""
FastAPI Application Entry Point
Deep Learning-Based Stock Price Forecasting Using LSTM and Bi-Directional LSTM Networks
"""

import os
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from app.database import check_db_connection, engine, Base
from app.routers import stock, prediction, watchlist, history

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan context: verify PostgreSQL and create tables."""
    logger.info("Initializing FastAPI backend...")
    
    # 1. Strict PostgreSQL Connection Check
    check_db_connection()
    
    # 2. Create DDL Tables in PostgreSQL
    try:
        Base.metadata.create_all(bind=engine)
        logger.info("PostgreSQL DDL tables verified/created successfully.")
    except Exception as e:
        logger.error(f"Failed to create PostgreSQL tables: {e}")
        raise RuntimeError(f"CRITICAL: Failed to initialize PostgreSQL tables: {e}") from e

    yield
    logger.info("Shutting down FastAPI backend...")


app = FastAPI(
    title="Deep Learning-Based Stock Price Forecasting System",
    description="College Major Project API using Bidirectional LSTM (Bi-LSTM) and PostgreSQL.",
    version="1.0.0",
    lifespan=lifespan,
)

# Enable CORS for React + Vite client
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict to frontend origin in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(stock.router)
app.include_router(prediction.router)
app.include_router(watchlist.router)
app.include_router(history.router)


@app.get("/api/health", tags=["Health"])
def health_check():
    """Service health check endpoint."""
    return {
        "status": "healthy",
        "database": "postgresql",
        "model_architecture": "Bidirectional LSTM (Bi-LSTM)",
    }


if __name__ == "__main__":
    import uvicorn

    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=port, reload=True)
