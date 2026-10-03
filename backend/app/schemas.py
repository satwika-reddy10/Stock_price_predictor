from datetime import datetime, date
from typing import List, Optional
from pydantic import BaseModel, Field


# ── Stock Info & History ───────────────────────────────────────────────────────

class StockInfoSchema(BaseModel):
    ticker: str
    name: str
    sector: str = "N/A"
    industry: str = "N/A"
    current_price: Optional[float] = None
    change: Optional[float] = None
    change_pct: Optional[float] = None
    volume: Optional[int] = 0
    market_cap: Optional[int] = 0
    pe_ratio: Optional[float] = None
    fifty_two_week_high: Optional[float] = Field(default=None, alias="52w_high")
    fifty_two_week_low: Optional[float] = Field(default=None, alias="52w_low")
    last_updated: Optional[str] = None

    class Config:
        populate_by_name = True


class PricePointSchema(BaseModel):
    date: str
    open: float
    high: float
    low: float
    close: float
    volume: int


class PriceHistorySchema(BaseModel):
    ticker: str
    history: List[PricePointSchema]


# ── Technical Indicators (UI Display: RSI, MACD, Bollinger Bands) ─────────────

class TechnicalIndicatorPointSchema(BaseModel):
    date: str
    rsi: Optional[float] = None
    macd: Optional[float] = None
    macd_signal: Optional[float] = None
    macd_hist: Optional[float] = None
    bb_upper: Optional[float] = None
    bb_middle: Optional[float] = None
    bb_lower: Optional[float] = None


class TechnicalIndicatorsResponseSchema(BaseModel):
    ticker: str
    indicators: List[TechnicalIndicatorPointSchema]


# ── Model Metrics & Forecasting ───────────────────────────────────────────────

class ModelMetricsSchema(BaseModel):
    rmse: float
    mae: float
    mape: float
    r2: float
    directional_accuracy: float


class ForecastStepSchema(BaseModel):
    date: str
    predicted_price: float
    confidence_lower: float
    confidence_upper: float


class TrainRequestSchema(BaseModel):
    epochs: int = Field(default=80, ge=5, le=300)
    sequence_length: int = Field(default=60, ge=10, le=200)


class TrainResponseSchema(BaseModel):
    ticker: str
    status: str
    epochs_run: int
    final_train_loss: float
    final_val_loss: float
    features_used: int
    test_metrics: ModelMetricsSchema


class PredictResponseSchema(BaseModel):
    ticker: str
    horizon_days: int
    predictions: List[ForecastStepSchema]
    metrics: Optional[ModelMetricsSchema] = None


class AnalysisResponseSchema(BaseModel):
    ticker: str
    info: StockInfoSchema
    price_history: List[PricePointSchema]
    indicators: List[TechnicalIndicatorPointSchema]
    forecast_1d: Optional[PredictResponseSchema] = None
    forecast_7d: Optional[PredictResponseSchema] = None
    forecast_30d: Optional[PredictResponseSchema] = None
    metrics: Optional[ModelMetricsSchema] = None
    timestamp: str


# ── Watchlist ──────────────────────────────────────────────────────────────────

class WatchlistCreateSchema(BaseModel):
    ticker: str = Field(..., max_length=10)
    notes: Optional[str] = None


class WatchlistResponseSchema(BaseModel):
    id: int
    ticker: str
    added_at: datetime
    notes: Optional[str] = None
    current_price: Optional[float] = None
    change_pct: Optional[float] = None

    class Config:
        from_attributes = True


# ── Prediction History ─────────────────────────────────────────────────────────

class PredictionHistoryResponseSchema(BaseModel):
    id: int
    ticker: str
    prediction_generated_at: datetime
    forecast_date: date
    horizon_days: int
    predicted_price: float
    confidence_lower: Optional[float] = None
    confidence_upper: Optional[float] = None
    actual_price: Optional[float] = None
    error_abs: Optional[float] = None
    error_pct: Optional[float] = None

    class Config:
        from_attributes = True
