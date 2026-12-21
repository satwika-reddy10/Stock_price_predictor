"""
FastAPI Router: Prediction History & Actual vs Predicted Evaluation (PostgreSQL-backed)
"""

import logging
from typing import List, Optional
from datetime import datetime, timedelta
from collections import defaultdict
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models_db import PredictionHistoryDB
from app.schemas import PredictionHistoryResponseSchema
from app.utils.data_fetcher import fetch_ohlcv

logger = logging.getLogger(__name__)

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
        query = query.filter(PredictionHistoryDB.ticker == ticker.upper().strip())

    records = query.order_by(PredictionHistoryDB.prediction_generated_at.desc()).limit(limit).all()

    # Backfill actual prices grouped by ticker (1 download per ticker instead of per row)
    today = datetime.utcnow().date()
    pending_by_ticker = defaultdict(list)
    for rec in records:
        if rec.forecast_date <= today and rec.actual_price is None:
            pending_by_ticker[rec.ticker].append(rec)

    updated = False
    for tkr, recs in pending_by_ticker.items():
        try:
            oldest_date = min(r.forecast_date for r in recs)
            period = "1mo" if (today - oldest_date) <= timedelta(days=25) else "1y"
            df = fetch_ohlcv(tkr, period=period)
            close_by_date = {
                idx.strftime("%Y-%m-%d"): float(val)
                for idx, val in zip(df.index, df["Close"])
            }
            for rec in recs:
                actual = close_by_date.get(rec.forecast_date.strftime("%Y-%m-%d"))
                if actual is not None and actual > 0:
                    rec.actual_price = round(actual, 2)
                    err_abs = abs(actual - rec.predicted_price)
                    rec.error_abs = round(err_abs, 2)
                    rec.error_pct = round((err_abs / actual) * 100, 2)
                    updated = True
        except Exception as e:
            logger.warning(f"Could not backfill actual prices for '{tkr}': {e}")

    if updated:
        db.commit()

    return records
