"""
Stock Data Fetcher (yfinance Pipeline)
Downloads historical OHLCV data and builds Close-derived indicator features.
"""

import pandas as pd
import numpy as np
import yfinance as yf
from datetime import datetime
import logging
from app.utils.indicators import compute_all_indicators

import time
from threading import Lock

logger = logging.getLogger(__name__)

_stock_cache = {}
_info_cache = {}
_cache_lock = Lock()
CACHE_TTL = 300  # 5 minutes in seconds

FEATURE_COLUMNS = [
    "Close",
    "EMA_9", "EMA_21", "EMA_50", "SMA_20", "SMA_50",
    "MACD", "MACD_Signal", "MACD_Hist",
    "RSI",
    "BB_Upper", "BB_Middle", "BB_Lower", "BB_Width", "BB_Percent",
    "Log_Return", "Return_5d",
    "Close_vs_SMA20", "Close_vs_SMA50",
]


def fetch_stock_data(
    ticker: str,
    period: str = "3y",
    interval: str = "1d",
) -> pd.DataFrame:
    """
    Download stock OHLCV data from yfinance and compute technical indicators.
    Uses in-memory TTL cache to eliminate duplicate network calls.
    """
    ticker = ticker.upper().strip()
    cache_key = (ticker, period, interval)
    now = time.time()

    with _cache_lock:
        if cache_key in _stock_cache:
            timestamp, cached_df = _stock_cache[cache_key]
            if now - timestamp < CACHE_TTL:
                logger.info(f"Returning cached {ticker} data (period={period})")
                return cached_df.copy()

    logger.info(f"Fetching {ticker} data from yfinance (period={period}, interval={interval})")

    stock = yf.Ticker(ticker)
    df = stock.history(period=period, interval=interval, auto_adjust=True)

    if df.empty:
        raise ValueError(f"No data returned for ticker '{ticker}'. Please verify the stock symbol.")

    df.index = pd.to_datetime(df.index)
    df = df[["Open", "High", "Low", "Close", "Volume"]].copy()
    df.dropna(inplace=True)

    logger.info(f"Downloaded {len(df)} rows for {ticker}")

    # Compute technical indicators
    df = compute_all_indicators(df)

    with _cache_lock:
        _stock_cache[cache_key] = (now, df)

    return df.copy()


def get_stock_info(ticker: str) -> dict:
    """Fetch company fundamental metadata from yfinance with TTL caching."""
    ticker = ticker.upper().strip()
    now = time.time()

    with _cache_lock:
        if ticker in _info_cache:
            timestamp, cached_info = _info_cache[ticker]
            if now - timestamp < CACHE_TTL:
                return cached_info.copy()

    try:
        stock = yf.Ticker(ticker)
        info = stock.info or {}
        result = {
            "name": info.get("longName", info.get("shortName", ticker)),
            "sector": info.get("sector", "N/A"),
            "industry": info.get("industry", "N/A"),
            "market_cap": info.get("marketCap", 0),
            "pe_ratio": info.get("trailingPE", None),
            "52w_high": info.get("fiftyTwoWeekHigh", None),
            "52w_low": info.get("fiftyTwoWeekLow", None),
            "avg_volume": info.get("averageVolume", 0),
            "description": info.get("longBusinessSummary", "")[:300],
        }
        with _cache_lock:
            _info_cache[ticker] = (now, result)
        return result
    except Exception as e:
        logger.warning(f"Could not fetch info for {ticker}: {e}")
        return {"name": ticker, "sector": "N/A", "industry": "N/A"}


def get_available_features(df: pd.DataFrame) -> list:
    """Return feature columns existing in DataFrame."""
    return [col for col in FEATURE_COLUMNS if col in df.columns]


def train_test_split_temporal(
    df: pd.DataFrame, test_ratio: float = 0.15
) -> tuple:
    """Split data temporally (no shuffling) for time-series evaluation."""
    split_idx = int(len(df) * (1 - test_ratio))
    return df.iloc[:split_idx], df.iloc[split_idx:]


def generate_price_history(df: pd.DataFrame, days: int = 90) -> list:
    """Convert price history to JSON-serializable list."""
    recent = df.tail(days)
    records = []
    for date, row in recent.iterrows():
        date_str = date.strftime("%Y-%m-%d") if hasattr(date, "strftime") else str(date)
        records.append({
            "date": date_str,
            "open": round(float(row["Open"]), 2) if "Open" in row else round(float(row["Close"]), 2),
            "high": round(float(row["High"]), 2) if "High" in row else round(float(row["Close"]), 2),
            "low": round(float(row["Low"]), 2) if "Low" in row else round(float(row["Close"]), 2),
            "close": round(float(row["Close"]), 2),
            "volume": int(row["Volume"]) if "Volume" in row else 0,
        })
    return records
