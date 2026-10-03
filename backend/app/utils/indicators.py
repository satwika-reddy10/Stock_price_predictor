"""
Technical Indicators Calculator (Close-Derived Feature Pipeline)
Computes EMA, SMA, MACD, RSI, and Bollinger Bands exclusively from Close prices.
Ensures zero data leakage during autoregressive multi-step forecasting.
"""

import pandas as pd
import numpy as np
import ta
from ta.trend import MACD, EMAIndicator, SMAIndicator
from ta.momentum import RSIIndicator
from ta.volatility import BollingerBands
import logging

logger = logging.getLogger(__name__)


def compute_all_indicators(df: pd.DataFrame) -> pd.DataFrame:
    """
    Compute 18 Close-derived technical indicator features.
    
    Required input column: Close
    
    Features generated:
      - Primary: Close
      - Moving Averages: EMA_9, EMA_21, EMA_50, SMA_20, SMA_50
      - MACD Suite: MACD, MACD_Signal, MACD_Hist
      - Momentum: RSI (14)
      - Bollinger Bands: BB_Upper, BB_Middle, BB_Lower, BB_Width, BB_Percent
      - Returns: Log_Return, Return_5d
      - Relative Position: Close_vs_SMA20, Close_vs_SMA50
    """
    df = df.copy()

    # 1. Moving Averages
    for period in [9, 21, 50]:
        df[f"EMA_{period}"] = EMAIndicator(df["Close"], window=period).ema_indicator()
    for period in [20, 50]:
        df[f"SMA_{period}"] = SMAIndicator(df["Close"], window=period).sma_indicator()

    # 2. MACD Suite (window_slow=26, window_fast=12, window_sign=9)
    macd = MACD(df["Close"], window_slow=26, window_fast=12, window_sign=9)
    df["MACD"] = macd.macd()
    df["MACD_Signal"] = macd.macd_signal()
    df["MACD_Hist"] = macd.macd_diff()

    # 3. RSI (14)
    df["RSI"] = RSIIndicator(df["Close"], window=14).rsi()

    # 4. Bollinger Bands (window=20, dev=2)
    bb = BollingerBands(df["Close"], window=20, window_dev=2)
    df["BB_Upper"] = bb.bollinger_hband()
    df["BB_Middle"] = bb.bollinger_mavg()
    df["BB_Lower"] = bb.bollinger_lband()
    df["BB_Width"] = bb.bollinger_wband()
    df["BB_Percent"] = bb.bollinger_pband()

    # 5. Price Return Features
    df["Log_Return"] = np.log(df["Close"] / df["Close"].shift(1))
    df["Return_5d"] = df["Close"].pct_change(5)

    # 6. Relative Positions
    df["Close_vs_SMA20"] = (df["Close"] - df["SMA_20"]) / df["SMA_20"] * 100
    df["Close_vs_SMA50"] = (df["Close"] - df["SMA_50"]) / df["SMA_50"] * 100

    # Drop initial NaN rows from indicator warmup periods
    df.dropna(inplace=True)

    return df


def get_ui_indicators(df: pd.DataFrame, days: int = 90) -> list:
    """
    Extract RSI, MACD, and Bollinger Bands for UI display.
    """
    recent = df.tail(days)
    records = []
    for date, row in recent.iterrows():
        date_str = date.strftime("%Y-%m-%d") if hasattr(date, "strftime") else str(date)
        records.append({
            "date": date_str,
            "rsi": round(float(row["RSI"]), 2) if "RSI" in row and not pd.isna(row["RSI"]) else None,
            "macd": round(float(row["MACD"]), 4) if "MACD" in row and not pd.isna(row["MACD"]) else None,
            "macd_signal": round(float(row["MACD_Signal"]), 4) if "MACD_Signal" in row and not pd.isna(row["MACD_Signal"]) else None,
            "macd_hist": round(float(row["MACD_Hist"]), 4) if "MACD_Hist" in row and not pd.isna(row["MACD_Hist"]) else None,
            "bb_upper": round(float(row["BB_Upper"]), 2) if "BB_Upper" in row and not pd.isna(row["BB_Upper"]) else None,
            "bb_middle": round(float(row["BB_Middle"]), 2) if "BB_Middle" in row and not pd.isna(row["BB_Middle"]) else None,
            "bb_lower": round(float(row["BB_Lower"]), 2) if "BB_Lower" in row and not pd.isna(row["BB_Lower"]) else None,
        })
    return records
