"""
FastAPI Router: Stock Market Data & Technical Indicators
"""

from fastapi import APIRouter, HTTPException, Query
from app.schemas import (
    StockInfoSchema,
    PriceHistorySchema,
    TechnicalIndicatorsResponseSchema,
)
from app.utils.data_fetcher import (
    fetch_stock_data,
    get_stock_info,
    generate_price_history,
)
from app.utils.indicators import get_ui_indicators

router = APIRouter(prefix="/api/stock", tags=["Stock Data"])


@router.get("/{ticker}/info", response_model=StockInfoSchema)
def get_info(ticker: str):
    """Return company metadata and latest quote."""
    ticker = ticker.upper()
    try:
        info = get_stock_info(ticker)
        df = fetch_stock_data(ticker, period="5d")
        latest = df.iloc[-1]
        prev = df.iloc[-2]
        change = float(latest["Close"] - prev["Close"])
        change_pct = float(change / prev["Close"] * 100)

        return StockInfoSchema(
            ticker=ticker,
            name=info.get("name", ticker),
            sector=info.get("sector", "N/A"),
            industry=info.get("industry", "N/A"),
            current_price=round(float(latest["Close"]), 2),
            change=round(change, 2),
            change_pct=round(change_pct, 2),
            volume=int(latest["Volume"]) if "Volume" in latest else 0,
            market_cap=info.get("market_cap", 0),
            pe_ratio=info.get("pe_ratio", None),
            fifty_two_week_high=info.get("52w_high", None),
            fifty_two_week_low=info.get("52w_low", None),
            last_updated=df.index[-1].strftime("%Y-%m-%d"),
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to fetch stock info for '{ticker}': {str(e)}")


@router.get("/{ticker}/history", response_model=PriceHistorySchema)
def get_history(ticker: str, days: int = Query(default=90, ge=5, le=1000)):
    """Return historical OHLCV data for charting."""
    ticker = ticker.upper()
    try:
        df = fetch_stock_data(ticker, period="2y")
        history = generate_price_history(df, days=days)
        return PriceHistorySchema(ticker=ticker, history=history)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to fetch price history for '{ticker}': {str(e)}")


@router.get("/{ticker}/indicators", response_model=TechnicalIndicatorsResponseSchema)
def get_indicators(ticker: str, days: int = Query(default=90, ge=5, le=1000)):
    """Return RSI, MACD, and Bollinger Bands technical indicators for UI display."""
    ticker = ticker.upper()
    try:
        df = fetch_stock_data(ticker, period="2y")
        indicators = get_ui_indicators(df, days=days)
        return TechnicalIndicatorsResponseSchema(ticker=ticker, indicators=indicators)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to calculate indicators for '{ticker}': {str(e)}")
