"""
FastAPI Router: Prediction History & Actual vs Predicted Evaluation (PostgreSQL-backed)
"""

from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models_db import PredictionHistoryDB
from app.schemas import PredictionHistoryResponseSchema
from app.utils.data_fetcher import fetch_stock_data

router = APIRouter(prefix="/api/history", tags=["Prediction History"])


@router.get("", response_model=List[PredictionHistoryResponseSchema])
def get_prediction_history(
    ticker: Optional[str] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=500),
    db: Session = Depends(get_db),
):
    """
    Fetch prediction history logs from PostgreSQL.
    Optionally evaluates actual market prices and computes error metrics for past forecast dates.
    """
    query = db.query(PredictionHistoryDB)
    if ticker:
        query = query.filter(PredictionHistoryDB.ticker == ticker.upper())

    records = query.order_by(PredictionHistoryDB.prediction_generated_at.desc()).limit(limit).all()

    # Backfill actual prices if date has passed and actual price is not yet stored
    today = datetime.utcnow().date()
    updated = False

    for rec in records:
        if rec.forecast_date <= today and rec.actual_price is None:
            try:
                df = fetch_stock_data(rec.ticker, period="1m")
                # Match forecast date in DataFrame index
                matched_rows = df[df.index.strftime("%Y-%m-%d") == rec.forecast_date.strftime("%Y-%m-%d")]
                if not matched_rows.empty:
                    actual = float(matched_rows["Close"].iloc[0])
                    rec.actual_price = round(actual, 2)
                    err_abs = abs(actual - rec.predicted_price)
                    rec.error_abs = round(err_abs, 2)
                    rec.error_pct = round((err_abs / actual) * 100, 2)
                    updated = True
            except Exception:
                pass

    if updated:
        db.commit()

    return records
