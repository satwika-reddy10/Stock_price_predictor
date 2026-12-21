"""
Stock Data Fetcher (yfinance Pipeline)
Downloads historical OHLCV data and builds Close-derived indicator features.
"""

import pandas as pd
import numpy as np
import yfinance as yf
from datetime import datetime
import logging
import time
from threading import Lock
from app.utils.indicators import compute_all_indicators

logger = logging.getLogger(__name__)

_ohlcv_cache = {}
_stock_cache = {}
_info_cache = {}
_cache_lock = Lock()
_inflight_locks = {}
_inflight_guard = Lock()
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


def _get_key_lock(key) -> Lock:
    """Return a per-key lock so concurrent duplicate requests coalesce onto one fetch."""
    with _inflight_guard:
        lock = _inflight_locks.get(key)
        if lock is None:
            lock = Lock()
            _inflight_locks[key] = lock
        return lock


def fetch_ohlcv(
    ticker: str,
    period: str = "5d",
    interval: str = "1d",
) -> pd.DataFrame:
    """
    Download raw OHLCV data from yfinance WITHOUT indicator warmup dropping rows.
    Safe for short periods like '5d' and '1mo'. Uses TTL cache + single-flight locking.
    """
    ticker = ticker.upper().strip()
    cache_key = ("ohlcv", ticker, period, interval)
    now = time.time()

    with _cache_lock:
        if cache_key in _ohlcv_cache:
            timestamp, cached_df = _ohlcv_cache[cache_key]
            if now - timestamp < CACHE_TTL:
                return cached_df.copy()

    key_lock = _get_key_lock(cache_key)
    with key_lock:
        now = time.time()
        with _cache_lock:
            if cache_key in _ohlcv_cache:
                timestamp, cached_df = _ohlcv_cache[cache_key]
                if now - timestamp < CACHE_TTL:
                    return cached_df.copy()

        logger.info(f"Fetching raw OHLCV for {ticker} (period={period}, interval={interval})")
        stock = yf.Ticker(ticker)
        df = stock.history(period=period, interval=interval, auto_adjust=True)

        if df.empty:
            raise ValueError(f"No data returned for ticker '{ticker}'. Please verify the stock symbol.")

        df.index = pd.to_datetime(df.index)
        df = df[["Open", "High", "Low", "Close", "Volume"]].copy()
        df.dropna(inplace=True)

        if df.empty:
            raise ValueError(f"No valid price rows returned for ticker '{ticker}'.")

        with _cache_lock:
            _ohlcv_cache[cache_key] = (time.time(), df)

        return df.copy()


def get_quick_quote(ticker: str) -> dict:
    """Return latest price and daily change for a ticker using a lightweight 5d OHLCV fetch."""
    ticker = ticker.upper().strip()
    df = fetch_ohlcv(ticker, period="5d")
    latest = df.iloc[-1]
    prev = df.iloc[-2] if len(df) >= 2 else latest
    prev_close = float(prev["Close"])
    latest_close = float(latest["Close"])
    change = latest_close - prev_close
    change_pct = (change / prev_close * 100) if prev_close else 0.0
    return {
        "ticker": ticker,
        "current_price": round(latest_close, 2),
        "change": round(change, 2),
        "change_pct": round(change_pct, 2),
        "volume": int(latest["Volume"]) if "Volume" in latest else 0,
        "last_updated": df.index[-1].strftime("%Y-%m-%d"),
    }


def fetch_stock_data(
    ticker: str,
    period: str = "3y",
    interval: str = "1d",
) -> pd.DataFrame:
    """
    Download stock OHLCV data from yfinance and compute technical indicators.
    Uses in-memory TTL cache + single-flight locking to eliminate duplicate network calls.
    """
    ticker = ticker.upper().strip()
    cache_key = ("ind", ticker, period, interval)
    now = time.time()

    with _cache_lock:
        if cache_key in _stock_cache:
            timestamp, cached_df = _stock_cache[cache_key]
            if now - timestamp < CACHE_TTL:
                logger.info(f"Returning cached {ticker} data (period={period})")
                return cached_df.copy()

    key_lock = _get_key_lock(cache_key)
    with key_lock:
        now = time.time()
        with _cache_lock:
            if cache_key in _stock_cache:
                timestamp, cached_df = _stock_cache[cache_key]
                if now - timestamp < CACHE_TTL:
                    return cached_df.copy()

        df = fetch_ohlcv(ticker, period=period, interval=interval)
        logger.info(f"Downloaded {len(df)} rows for {ticker}")

        # Compute technical indicators
        df = compute_all_indicators(df)
        if df.empty:
            raise ValueError(
                f"Insufficient historical data for ticker '{ticker}' to compute technical indicators."
            )

        with _cache_lock:
            _stock_cache[cache_key] = (time.time(), df)

        return df.copy()


def get_stock_info(ticker: str) -> dict:
    """Fetch company fundamental metadata from yfinance with TTL caching and single-flight locking."""
    ticker = ticker.upper().strip()
    now = time.time()

    with _cache_lock:
        if ticker in _info_cache:
            timestamp, cached_info = _info_cache[ticker]
            if now - timestamp < CACHE_TTL:
                return cached_info.copy()

    key_lock = _get_key_lock(("info", ticker))
    with key_lock:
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
                "name": info.get("longName") or info.get("shortName") or ticker,
                "sector": info.get("sector") or "N/A",
                "industry": info.get("industry") or "N/A",
                "market_cap": info.get("marketCap") or 0,
                "pe_ratio": info.get("trailingPE", None),
                "52w_high": info.get("fiftyTwoWeekHigh", None),
                "52w_low": info.get("fiftyTwoWeekLow", None),
                "avg_volume": info.get("averageVolume") or 0,
                "description": (info.get("longBusinessSummary") or "")[:300],
            }
            if info:
                with _cache_lock:
                    _info_cache[ticker] = (time.time(), result)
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
