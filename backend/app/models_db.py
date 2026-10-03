from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, Date, Text
from app.database import Base


class WatchlistDB(Base):
    __tablename__ = "watchlist"

    id = Column(Integer, primary_key=True, index=True)
    ticker = Column(String(10), unique=True, index=True, nullable=False)
    added_at = Column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)
    notes = Column(Text, nullable=True)


class PredictionHistoryDB(Base):
    __tablename__ = "prediction_history"

    id = Column(Integer, primary_key=True, index=True)
    ticker = Column(String(10), index=True, nullable=False)
    prediction_generated_at = Column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)
    forecast_date = Column(Date, index=True, nullable=False)
    horizon_days = Column(Integer, nullable=False)
    predicted_price = Column(Float, nullable=False)
    confidence_lower = Column(Float, nullable=True)
    confidence_upper = Column(Float, nullable=True)
    actual_price = Column(Float, nullable=True)
    error_abs = Column(Float, nullable=True)
    error_pct = Column(Float, nullable=True)


class ModelMetricsDB(Base):
    __tablename__ = "model_metrics"

    id = Column(Integer, primary_key=True, index=True)
    ticker = Column(String(10), index=True, nullable=False)
    trained_at = Column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)
    rmse = Column(Float, nullable=False)
    mae = Column(Float, nullable=False)
    mape = Column(Float, nullable=False)
    r2 = Column(Float, nullable=False)
    directional_accuracy = Column(Float, nullable=False)
    epochs_run = Column(Integer, nullable=False)
    feature_count = Column(Integer, nullable=False)
