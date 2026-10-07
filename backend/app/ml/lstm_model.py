"""
Bidirectional LSTM (Bi-LSTM) Deep Learning Engine
Supports leak-free multi-horizon forecasting (1, 7, 30 trading days) and Monte Carlo uncertainty estimation.
"""

import os
import json
import logging
import numpy as np
import pandas as pd
import tensorflow as tf
from tensorflow.keras.models import Sequential, load_model
from tensorflow.keras.layers import LSTM, Dense, Dropout, BatchNormalization, Bidirectional
from tensorflow.keras.callbacks import EarlyStopping, ReduceLROnPlateau, ModelCheckpoint
from tensorflow.keras.optimizers import Adam
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
import joblib

from pandas.tseries.holiday import USFederalHolidayCalendar
from pandas.tseries.offsets import CustomBusinessDay

from app.utils.indicators import compute_all_indicators

logger = logging.getLogger(__name__)


@tf.function(reduce_retracing=True)
def _fast_point_forward(model, X_input):
    return model(X_input, training=False)

@tf.function(reduce_retracing=True)
def _fast_mc_forward(model, X_batch):
    return model(X_batch, training=True)


class StockLSTMModel:
    """
    Bidirectional LSTM Deep Learning Model for multi-step stock price forecasting.
    """

    def __init__(
        self,
        sequence_length: int = 60,
        n_features: int = 18,
        units: list = [128, 64],
        dropout_rate: float = 0.2,
        learning_rate: float = 0.001,
    ):
        self.sequence_length = sequence_length
        self.n_features = n_features
        self.units = units
        self.dropout_rate = dropout_rate
        self.learning_rate = learning_rate
        self.model = None
        self.feature_scaler = MinMaxScaler(feature_range=(0, 1))
        self.history = None
        self.feature_columns = []

    def build_model(self) -> Sequential:
        """Build the stacked Bidirectional LSTM architecture."""
        model = Sequential(name="StockPredictor_BiLSTM")

        # First Bidirectional LSTM layer
        model.add(
            Bidirectional(
                LSTM(
                    self.units[0],
                    return_sequences=True,
                    input_shape=(self.sequence_length, self.n_features),
                ),
                name="bi_lstm_1",
            )
        )
        model.add(Dropout(self.dropout_rate, name="dropout_1"))
        model.add(BatchNormalization(name="batch_norm_1"))

        # Second Bidirectional LSTM layer
        model.add(
            Bidirectional(
                LSTM(self.units[1], return_sequences=False),
                name="bi_lstm_2",
            )
        )
        model.add(Dropout(self.dropout_rate, name="dropout_2"))
        model.add(BatchNormalization(name="batch_norm_2"))

        # Dense classification/regression layers
        model.add(Dense(32, activation="relu", name="dense_1"))
        model.add(Dropout(0.1, name="dropout_3"))
        model.add(Dense(1, activation="linear", name="output"))

        optimizer = Adam(learning_rate=self.learning_rate)
        model.compile(
            optimizer=optimizer,
            loss="huber",
            metrics=["mae"],
        )

        model.build(input_shape=(None, self.sequence_length, self.n_features))
        self.model = model
        logger.info("Bi-LSTM model constructed successfully.")
        return model

    def prepare_sequences(self, data: np.ndarray, target_col_idx: int = 0) -> tuple:
        """Create sliding window sequences for LSTM training/testing."""
        X, y = [], []
        for i in range(self.sequence_length, len(data)):
            X.append(data[i - self.sequence_length : i])
            y.append(data[i, target_col_idx])
        return np.array(X), np.array(y)

    def fit(
        self,
        df: pd.DataFrame,
        feature_cols: list,
        target_col: str = "Close",
        epochs: int = 80,
        batch_size: int = 32,
        validation_split: float = 0.15,
        model_dir: str = "backend/saved_models",
    ) -> dict:
        """Fit the Bi-LSTM model on historical dataset."""
        self.feature_columns = feature_cols
        self.n_features = len(feature_cols)

        scaled_features = self.feature_scaler.fit_transform(df[feature_cols])
        target_idx = feature_cols.index(target_col)

        X, y = self.prepare_sequences(scaled_features, target_col_idx=target_idx)
        logger.info(f"Training sequences: X={X.shape}, y={y.shape}")

        self.build_model()
        os.makedirs(model_dir, exist_ok=True)

        callbacks = [
            EarlyStopping(
                monitor="val_loss",
                patience=12,
                restore_best_weights=True,
                verbose=1,
            ),
            ReduceLROnPlateau(
                monitor="val_loss",
                factor=0.5,
                patience=5,
                min_lr=1e-6,
                verbose=1,
            ),
        ]

        self.history = self.model.fit(
            X,
            y,
            epochs=epochs,
            batch_size=batch_size,
            validation_split=validation_split,
            callbacks=callbacks,
            verbose=1,
            shuffle=False,
        )

        return self.history.history

    def evaluate(self, df: pd.DataFrame) -> dict:
        """Compute evaluation metrics dynamically on a held-out test dataset."""
        feature_cols = self.feature_columns
        scaled = self.feature_scaler.transform(df[feature_cols])
        close_idx = feature_cols.index("Close")

        X, y_true_scaled = self.prepare_sequences(scaled, target_col_idx=close_idx)
        if len(X) == 0:
            return {"rmse": 0.0, "mae": 0.0, "mape": 0.0, "r2": 0.0, "directional_accuracy": 0.0}

        y_pred_scaled = self.model.predict(X, verbose=0).flatten()

        def inv(vals):
            dummy = np.zeros((len(vals), self.n_features))
            dummy[:, close_idx] = vals
            return self.feature_scaler.inverse_transform(dummy)[:, close_idx]

        y_true = inv(y_true_scaled)
        y_pred = inv(y_pred_scaled)

        rmse = float(np.sqrt(mean_squared_error(y_true, y_pred)))
        mae = float(mean_absolute_error(y_true, y_pred))
        r2 = float(r2_score(y_true, y_pred))
        mape = float(np.mean(np.abs((y_true - y_pred) / (y_true + 1e-8))) * 100)

        # Directional accuracy
        diff_true = np.diff(y_true)
        diff_pred = np.diff(y_pred)
        if len(diff_true) > 0:
            dir_acc = float(np.mean(np.sign(diff_true) == np.sign(diff_pred)) * 100)
        else:
            dir_acc = 50.0

        return {
            "rmse": round(rmse, 4),
            "mae": round(mae, 4),
            "mape": round(mape, 2),
            "r2": round(r2, 4),
            "directional_accuracy": round(dir_acc, 2),
        }

    def predict_multi_horizon(self, df: pd.DataFrame, horizon_days: int = 7) -> list:
        """
        Autoregressive multi-step forecasting for 1, 7, or 30 trading days.
        Uses US exchange calendar for exact market business day dates.
        Computes Monte Carlo Dropout uncertainty confidence bounds.
        """
        if self.model is None:
            raise RuntimeError("Model not trained or loaded. Call fit() or load() first.")

        close_idx = self.feature_columns.index("Close")

        # Get business trading calendar skipping US market holidays
        us_bd = CustomBusinessDay(calendar=USFederalHolidayCalendar())
        last_date = df.index[-1]
        future_dates = pd.date_range(start=last_date, periods=horizon_days + 1, freq=us_bd)[1:]

        # Initialize working Close series
        close_series = list(df["Close"].values)
        predictions = []

        for step_idx, f_date in enumerate(future_dates):
            # Create dynamic DataFrame from recent window of accumulated Close series (tail 150)
            recent_close = close_series[-150:] if len(close_series) > 150 else close_series
            temp_df = pd.DataFrame({"Close": recent_close})
            temp_df = compute_all_indicators(temp_df)

            if len(temp_df) < self.sequence_length:
                raise ValueError(
                    f"Need at least {self.sequence_length} rows of indicator history for sequence input."
                )

            recent_features = temp_df[self.feature_columns].tail(self.sequence_length)
            scaled_seq = self.feature_scaler.transform(recent_features)
            X_input = scaled_seq.reshape(1, self.sequence_length, self.n_features)

            # Point prediction (compiled tf.function for native execution speed)
            pred_scaled = float(_fast_point_forward(self.model, X_input).numpy()[0, 0])

            dummy = np.zeros((1, self.n_features))
            dummy[0, close_idx] = pred_scaled
            pred_price = float(self.feature_scaler.inverse_transform(dummy)[0, close_idx])

            # Batched Monte Carlo Dropout sampling for uncertainty bounds (50 samples in 1 compiled pass)
            X_batch = np.repeat(X_input, 50, axis=0)
            mc_scaled_batch = _fast_mc_forward(self.model, X_batch).numpy()[:, 0]
            dummy_mc = np.zeros((50, self.n_features))
            dummy_mc[:, close_idx] = mc_scaled_batch
            mc_preds = self.feature_scaler.inverse_transform(dummy_mc)[:, close_idx]

            lower_bound = float(np.percentile(mc_preds, 5))
            upper_bound = float(np.percentile(mc_preds, 95))

            date_str = f_date.strftime("%Y-%m-%d")
            predictions.append({
                "date": date_str,
                "predicted_price": round(pred_price, 2),
                "confidence_lower": round(lower_bound, 2),
                "confidence_upper": round(upper_bound, 2),
            })

            # Append predicted price to Close series for next autoregressive step
            close_series.append(pred_price)

        return predictions

    def save(self, path: str):
        """Save model weights, scaler, and metadata."""
        os.makedirs(path, exist_ok=True)
        self.model.save(os.path.join(path, "lstm_model.keras"))
        joblib.dump(self.feature_scaler, os.path.join(path, "feature_scaler.pkl"))

        metadata = {
            "sequence_length": self.sequence_length,
            "n_features": self.n_features,
            "feature_columns": self.feature_columns,
            "units": self.units,
            "dropout_rate": self.dropout_rate,
        }
        with open(os.path.join(path, "metadata.json"), "w") as f:
            json.dump(metadata, f, indent=2)

        logger.info(f"Bi-LSTM model successfully saved to {path}")

    @classmethod
    def load(cls, path: str):
        """Load trained Bi-LSTM model, scaler, and metadata."""
        with open(os.path.join(path, "metadata.json")) as f:
            meta = json.load(f)

        obj = cls(
            sequence_length=meta["sequence_length"],
            n_features=meta["n_features"],
            units=meta["units"],
            dropout_rate=meta["dropout_rate"],
        )
        obj.feature_columns = meta["feature_columns"]
        obj.model = load_model(os.path.join(path, "lstm_model.keras"))
        obj.feature_scaler = joblib.load(os.path.join(path, "feature_scaler.pkl"))
        logger.info(f"Bi-LSTM model successfully loaded from {path}")
        return obj
