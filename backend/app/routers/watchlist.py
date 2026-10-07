"""
FastAPI Router: Watchlist Management (PostgreSQL-backed)
"""

from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models_db import WatchlistDB
from app.schemas import WatchlistCreateSchema, WatchlistResponseSchema
from app.utils.data_fetcher import fetch_stock_data

router = APIRouter(prefix="/api/watchlist", tags=["Watchlist"])


from concurrent.futures import ThreadPoolExecutor

@router.get("", response_model=List[WatchlistResponseSchema])
def get_watchlist(db: Session = Depends(get_db)):
    """Fetch user watchlist from PostgreSQL with live quotes in parallel."""
    items = db.query(WatchlistDB).order_by(WatchlistDB.added_at.desc()).all()
    if not items:
        return []

    def fetch_item_quote(item):
        current_price = None
        change_pct = None
        try:
            df = fetch_stock_data(item.ticker, period="5d")
            if len(df) >= 2:
                latest = float(df["Close"].iloc[-1])
                prev = float(df["Close"].iloc[-2])
                current_price = round(latest, 2)
                change_pct = round(((latest - prev) / prev) * 100, 2)
        except Exception:
            pass

        return WatchlistResponseSchema(
            id=item.id,
            ticker=item.ticker,
            added_at=item.added_at,
            notes=item.notes,
            current_price=current_price,
            change_pct=change_pct,
        )

    with ThreadPoolExecutor(max_workers=min(10, len(items))) as executor:
        response = list(executor.map(fetch_item_quote, items))

    return response


@router.post("", response_model=WatchlistResponseSchema, status_code=status.HTTP_201_CREATED)
def add_to_watchlist(payload: WatchlistCreateSchema, db: Session = Depends(get_db)):
    """Add a stock ticker to PostgreSQL watchlist."""
    ticker = payload.ticker.upper().strip()

    existing = db.query(WatchlistDB).filter(WatchlistDB.ticker == ticker).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Ticker '{ticker}' is already in your watchlist.")

    item = WatchlistDB(ticker=ticker, notes=payload.notes)
    db.add(item)
    db.commit()
    db.refresh(item)

    return WatchlistResponseSchema.model_validate(item)


@router.delete("/{ticker}", status_code=status.HTTP_204_NO_CONTENT)
def remove_from_watchlist(ticker: str, db: Session = Depends(get_db)):
    """Remove a stock ticker from PostgreSQL watchlist."""
    ticker = ticker.upper().strip()
    item = db.query(WatchlistDB).filter(WatchlistDB.ticker == ticker).first()
    if not item:
        raise HTTPException(status_code=404, detail=f"Ticker '{ticker}' not found in watchlist.")

    db.delete(item)
    db.commit()
    return None
