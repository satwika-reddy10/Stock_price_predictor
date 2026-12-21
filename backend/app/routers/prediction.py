"""
FastAPI Router: Bi-LSTM Training, Multi-Horizon Forecasting & Analysis
"""

import os
import time
import logging
from concurrent.futures import ThreadPoolExecutor
from threading import Lock
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models_db import ModelMetricsDB, PredictionHistoryDB
from app.schemas import (
    TrainRequestSchema,
    TrainResponseSchema,
    PredictResponseSchema,
    AnalysisResponseSchema,
    ModelMetricsSchema,
    StockInfoSchema,
)
from app.ml.lstm_model import StockLSTMModel
from app.utils.data_fetcher import (
    fetch_stock_data,
    get_stock_info,
    get_available_features,
    train_test_split_temporal,
    generate_price_history,
)
from app.utils.indicators import get_ui_indicators

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/stock", tags=["Model & Predictions"])

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODEL_DIR = os.getenv("MODEL_DIR")
if not MODEL_DIR:
    candidate_1 = os.path.join(BASE_DIR, "saved_models")
    candidate_2 = os.path.join(BASE_DIR, "backend", "saved_models")
    if os.path.exists(candidate_1):
        MODEL_DIR = candidate_1
    elif os.path.exists(candidate_2):
        MODEL_DIR = candidate_2
    else:
        MODEL_DIR = candidate_1

_model_cache: dict[str, StockLSTMModel] = {}
_analysis_cache: dict[str, tuple[float, AnalysisResponseSchema]] = {}
_analysis_cache_lock = Lock()
_analysis_inflight_locks: dict[str, Lock] = {}
_analysis_inflight_guard = Lock()
ANALYSIS_CACHE_TTL = 180  # 3 minutes


def _get_analysis_lock(ticker: str) -> Lock:
    with _analysis_inflight_guard:
        lock = _analysis_inflight_locks.get(ticker)
        if lock is None:
            lock = Lock()
            _analysis_inflight_locks[ticker] = lock
        return lock


def _invalidate_analysis_cache(ticker: str):
    with _analysis_cache_lock:
        _analysis_cache.pop(ticker.upper().strip(), None)


def get_or_load_model(ticker: str) -> StockLSTMModel | None:
    """Helper to retrieve cached model or load from disk."""
    if ticker in _model_cache:
        return _model_cache[ticker]
    path = os.path.join(MODEL_DIR, ticker)
    if os.path.exists(path):
        try:
            model = StockLSTMModel.load(path)
            _model_cache[ticker] = model
            return model
        except Exception as e:
            logger.warning(f"Could not load Bi-LSTM model for {ticker}: {e}")
    return None


@router.post("/{ticker}/train", response_model=TrainResponseSchema)
def train_model(
    ticker: str,
    payload: TrainRequestSchema = TrainRequestSchema(),
    db: Session = Depends(get_db),
):
    """Train (or retrain) the Bidirectional LSTM model for a ticker."""
    ticker = ticker.upper()
    try:
        logger.info(f"Initiating Bi-LSTM training for {ticker}")
        df = fetch_stock_data(ticker, period="3y")
        feature_cols = get_available_features(df)
        train_df, test_df = train_test_split_temporal(df, test_ratio=0.15)

        model = StockLSTMModel(
            sequence_length=payload.sequence_length,
            units=[128, 64],
            dropout_rate=0.2,
        )

        history = model.fit(
            train_df,
            feature_cols=feature_cols,
            target_col="Close",
            epochs=payload.epochs,
            batch_size=32,
            model_dir=MODEL_DIR,
        )

        metrics = model.evaluate(test_df)
        model_path = os.path.join(MODEL_DIR, ticker)
        model.save(model_path)
        _model_cache[ticker] = model
        _invalidate_analysis_cache(ticker)

        # Log metrics to PostgreSQL
        db_metrics = ModelMetricsDB(
            ticker=ticker,
            trained_at=datetime.utcnow(),
            rmse=metrics["rmse"],
            mae=metrics["mae"],
            mape=metrics["mape"],
            r2=metrics["r2"],
            directional_accuracy=metrics["directional_accuracy"],
            epochs_run=len(history.get("loss", [])),
            feature_count=len(feature_cols),
        )
        db.add(db_metrics)
        db.commit()

        return TrainResponseSchema(
            ticker=ticker,
            status="trained",
            epochs_run=len(history.get("loss", [])),
            final_train_loss=round(float(history["loss"][-1]), 6),
            final_val_loss=round(float(history["val_loss"][-1]), 6),
            features_used=len(feature_cols),
            test_metrics=ModelMetricsSchema(**metrics),
        )

    except Exception as e:
        logger.exception(f"Bi-LSTM training failed for {ticker}")
        raise HTTPException(status_code=500, detail=f"Training failed: {str(e)}")


@router.get("/{ticker}/predict", response_model=PredictResponseSchema)
def predict_stock(
    ticker: str,
    horizon: int = Query(default=1, description="Forecast horizon in trading days (1, 7, or 30)"),
    db: Session = Depends(get_db),
):
    """Generate 1, 7, or 30 trading day forecast using Bi-LSTM."""
    ticker = ticker.upper()
    if horizon not in (1, 7, 30):
        raise HTTPException(status_code=400, detail="Forecast horizon must be 1, 7, or 30 trading days.")

    model = get_or_load_model(ticker)
    if model is None:
        raise HTTPException(
            status_code=404,
            detail=f"No trained Bi-LSTM model found for ticker '{ticker}'. Please call POST /api/stock/{ticker}/train first.",
        )

    try:
        df = fetch_stock_data(ticker, period="1y")
        predictions = model.predict_multi_horizon(df, horizon_days=horizon)

        # Retrieve latest metrics from PostgreSQL
        metric_record = (
            db.query(ModelMetricsDB)
            .filter(ModelMetricsDB.ticker == ticker)
            .order_by(ModelMetricsDB.trained_at.desc())
            .first()
        )
        metrics_schema = None
        if metric_record:
            metrics_schema = ModelMetricsSchema(
                rmse=metric_record.rmse,
                mae=metric_record.mae,
                mape=metric_record.mape,
                r2=metric_record.r2,
                directional_accuracy=metric_record.directional_accuracy,
            )

        # Save predictions to PostgreSQL PredictionHistory table
        now = datetime.utcnow()
        for p in predictions:
            f_date = datetime.strptime(p["date"], "%Y-%m-%d").date()
            pred_db = PredictionHistoryDB(
                ticker=ticker,
                prediction_generated_at=now,
                forecast_date=f_date,
                horizon_days=horizon,
                predicted_price=p["predicted_price"],
                confidence_lower=p.get("confidence_lower"),
                confidence_upper=p.get("confidence_upper"),
            )
            db.add(pred_db)
        db.commit()

        return PredictResponseSchema(
            ticker=ticker,
            horizon_days=horizon,
            predictions=predictions,
            metrics=metrics_schema,
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        logger.exception(f"Prediction failed for {ticker}")
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")


@router.get("/{ticker}/analysis", response_model=AnalysisResponseSchema)
def get_analysis(ticker: str, db: Session = Depends(get_db)):
    """Comprehensive analysis endpoint aggregating info, history, UI indicators, and 1/7/30 day forecasts."""
    ticker = ticker.upper().strip()

    # Fast cache hit (prevents duplicate downloads/inferences from React StrictMode or repeat clicks)
    now_ts = time.time()
    with _analysis_cache_lock:
        cached = _analysis_cache.get(ticker)
        if cached and (now_ts - cached[0]) < ANALYSIS_CACHE_TTL:
            return cached[1]

    ticker_lock = _get_analysis_lock(ticker)
    with ticker_lock:
        now_ts = time.time()
        with _analysis_cache_lock:
            cached = _analysis_cache.get(ticker)
            if cached and (now_ts - cached[0]) < ANALYSIS_CACHE_TTL:
                return cached[1]

        try:
            # Fetch price history and company metadata in parallel
            with ThreadPoolExecutor(max_workers=2) as executor:
                df_future = executor.submit(fetch_stock_data, ticker, "2y")
                info_future = executor.submit(get_stock_info, ticker)
                df = df_future.result()
                info = info_future.result()

            latest = df.iloc[-1]
            prev = df.iloc[-2] if len(df) >= 2 else latest
            prev_close = float(prev["Close"])
            latest_close = float(latest["Close"])
            change = latest_close - prev_close
            change_pct = (change / prev_close * 100) if prev_close else 0.0

            recent_year = df.tail(252)
            fallback_52w_high = round(float(recent_year["High"].max()), 2) if "High" in recent_year else None
            fallback_52w_low = round(float(recent_year["Low"].min()), 2) if "Low" in recent_year else None

            info_schema = StockInfoSchema(
                ticker=ticker,
                name=info.get("name", ticker),
                sector=info.get("sector", "N/A"),
                industry=info.get("industry", "N/A"),
                current_price=round(latest_close, 2),
                change=round(change, 2),
                change_pct=round(change_pct, 2),
                volume=int(latest["Volume"]) if "Volume" in latest else 0,
                market_cap=info.get("market_cap", 0),
                pe_ratio=info.get("pe_ratio", None),
                fifty_two_week_high=info.get("52w_high") or fallback_52w_high,
                fifty_two_week_low=info.get("52w_low") or fallback_52w_low,
                last_updated=df.index[-1].strftime("%Y-%m-%d"),
            )

            history = generate_price_history(df, days=90)
            ui_indicators = get_ui_indicators(df, days=90)

            # Retrieve model & forecasts if available
            forecast_1d = None
            forecast_7d = None
            forecast_30d = None
            metrics_schema = None

            model = get_or_load_model(ticker)
            if model:
                try:
                    # Generate 30-day forecast once and slice for 1d, 7d, and 30d forecasts
                    p30_all = model.predict_multi_horizon(df, horizon_days=30)
                    p1 = p30_all[:1]
                    p7 = p30_all[:7]
                    p30 = p30_all[:30]

                    metric_record = (
                        db.query(ModelMetricsDB)
                        .filter(ModelMetricsDB.ticker == ticker)
                        .order_by(ModelMetricsDB.trained_at.desc())
                        .first()
                    )
                    if metric_record:
                        metrics_schema = ModelMetricsSchema(
                            rmse=metric_record.rmse,
                            mae=metric_record.mae,
                            mape=metric_record.mape,
                            r2=metric_record.r2,
                            directional_accuracy=metric_record.directional_accuracy,
                        )

                    forecast_1d = PredictResponseSchema(ticker=ticker, horizon_days=1, predictions=p1, metrics=metrics_schema)
                    forecast_7d = PredictResponseSchema(ticker=ticker, horizon_days=7, predictions=p7, metrics=metrics_schema)
                    forecast_30d = PredictResponseSchema(ticker=ticker, horizon_days=30, predictions=p30, metrics=metrics_schema)

                    # Log predictions to PostgreSQL PredictionHistory ledger (deduplicated per day)
                    try:
                        now = datetime.utcnow()
                        start_of_day = datetime(now.year, now.month, now.day)
                        existing_dates = {
                            row[0]
                            for row in db.query(PredictionHistoryDB.forecast_date)
                            .filter(
                                PredictionHistoryDB.ticker == ticker,
                                PredictionHistoryDB.prediction_generated_at >= start_of_day,
                                PredictionHistoryDB.prediction_generated_at < start_of_day + timedelta(days=1),
                            )
                            .all()
                        }
                        new_rows = []
                        for p in p30_all:
                            f_date = datetime.strptime(p["date"], "%Y-%m-%d").date()
                            if f_date not in existing_dates:
                                new_rows.append(
                                    PredictionHistoryDB(
                                        ticker=ticker,
                                        prediction_generated_at=now,
                                        forecast_date=f_date,
                                        horizon_days=30,
                                        predicted_price=p["predicted_price"],
                                        confidence_lower=p.get("confidence_lower"),
                                        confidence_upper=p.get("confidence_upper"),
                                    )
                                )
                        if new_rows:
                            db.add_all(new_rows)
                            db.commit()
                    except Exception as db_err:
                        logger.warning(f"Could not save prediction history to DB: {db_err}")
                        db.rollback()
                except Exception as ex:
                    logger.warning(f"Could not generate forecasts for {ticker}: {ex}")

            result = AnalysisResponseSchema(
                ticker=ticker,
                info=info_schema,
                price_history=history,
                indicators=ui_indicators,
                forecast_1d=forecast_1d,
                forecast_7d=forecast_7d,
                forecast_30d=forecast_30d,
                metrics=metrics_schema,
                timestamp=datetime.utcnow().isoformat(),
            )
            with _analysis_cache_lock:
                _analysis_cache[ticker] = (time.time(), result)
            return result
        except ValueError as e:
            raise HTTPException(status_code=404, detail=str(e))
        except Exception as e:
            logger.exception(f"Analysis failed for {ticker}")
            raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")
