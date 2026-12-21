"""
FastAPI Router: Stock Market Data & Technical Indicators
"""

from concurrent.futures import ThreadPoolExecutor
from typing import List
from fastapi import APIRouter, HTTPException, Query
from app.schemas import (
    StockInfoSchema,
    PriceHistorySchema,
    TechnicalIndicatorsResponseSchema,
)
from app.utils.data_fetcher import (
    fetch_ohlcv,
    fetch_stock_data,
    get_quick_quote,
    get_stock_info,
    generate_price_history,
)
from app.utils.indicators import get_ui_indicators

router = APIRouter(prefix="/api/stock", tags=["Stock Data"])


@router.get("/quotes", response_model=List[StockInfoSchema])
def get_quotes(tickers: str = Query(..., description="Comma-separated list of stock tickers")):
    """Return lightweight live quotes for multiple tickers in parallel."""
    symbols = [t.strip().upper() for t in tickers.split(",") if t.strip()][:12]
    if not symbols:
        return []

    def load_quote(sym: str):
        try:
            q = get_quick_quote(sym)
            return StockInfoSchema(
                ticker=sym,
                name=sym,
                current_price=q["current_price"],
                change=q["change"],
                change_pct=q["change_pct"],
                volume=q["volume"],
                last_updated=q["last_updated"],
            )
        except Exception:
            return None

    with ThreadPoolExecutor(max_workers=min(8, len(symbols))) as executor:
        results = list(executor.map(load_quote, symbols))

    return [r for r in results if r is not None]


@router.get("/{ticker}/info", response_model=StockInfoSchema)
def get_info(ticker: str):
    """Return company metadata and latest quote."""
    ticker = ticker.upper().strip()
    try:
        with ThreadPoolExecutor(max_workers=2) as executor:
            info_future = executor.submit(get_stock_info, ticker)
            quote_future = executor.submit(get_quick_quote, ticker)
            quote = quote_future.result()
            info = info_future.result()

        return StockInfoSchema(
            ticker=ticker,
            name=info.get("name", ticker),
            sector=info.get("sector", "N/A"),
            industry=info.get("industry", "N/A"),
            current_price=quote["current_price"],
            change=quote["change"],
            change_pct=quote["change_pct"],
            volume=quote["volume"],
            market_cap=info.get("market_cap", 0),
            pe_ratio=info.get("pe_ratio", None),
            fifty_two_week_high=info.get("52w_high", None),
            fifty_two_week_low=info.get("52w_low", None),
            last_updated=quote["last_updated"],
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to fetch stock info for '{ticker}': {str(e)}")


@router.get("/{ticker}/history", response_model=PriceHistorySchema)
def get_history(ticker: str, days: int = Query(default=90, ge=5, le=1000)):
    """Return historical OHLCV data for charting."""
    ticker = ticker.upper().strip()
    try:
        df = fetch_ohlcv(ticker, period="2y")
        history = generate_price_history(df, days=days)
        return PriceHistorySchema(ticker=ticker, history=history)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to fetch price history for '{ticker}': {str(e)}")


@router.get("/{ticker}/indicators", response_model=TechnicalIndicatorsResponseSchema)
def get_indicators(ticker: str, days: int = Query(default=90, ge=5, le=1000)):
    """Return RSI, MACD, and Bollinger Bands technical indicators for UI display."""
    ticker = ticker.upper().strip()
    try:
        df = fetch_stock_data(ticker, period="2y")
        indicators = get_ui_indicators(df, days=days)
        return TechnicalIndicatorsResponseSchema(ticker=ticker, indicators=indicators)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to calculate indicators for '{ticker}': {str(e)}")
