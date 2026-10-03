# 📈 Deep Learning-Based Stock Price Forecasting System

A college major project for multi-horizon stock price prediction (1, 7, and 30 trading days) using **Bidirectional LSTM (Bi-LSTM)** deep neural networks, **FastAPI**, **PostgreSQL**, and **React + Vite + Tailwind CSS**.

---

## 🏛️ Project Architecture

```
stock-price-predictor/
├── backend/
│   ├── app/
│   │   ├── main.py                   # FastAPI app & PostgreSQL startup check
│   │   ├── database.py               # PostgreSQL engine (strict fail if database unreachable)
│   │   ├── models_db.py              # SQLAlchemy ORM models (Watchlist, PredictionHistory, ModelMetrics)
│   │   ├── schemas.py                # Pydantic API validation schemas
│   │   ├── routers/
│   │   │   ├── stock.py              # Stock info, OHLCV history & technical indicators API
│   │   │   ├── prediction.py         # Bi-LSTM training & 1/7/30-day forecasting API
│   │   │   ├── watchlist.py          # PostgreSQL Watchlist CRUD API
│   │   │   └── history.py            # PostgreSQL Prediction History API
│   │   ├── ml/
│   │   │   └── lstm_model.py         # Bi-LSTM model class with multi-horizon forecasting
│   │   └── utils/
│   │       ├── data_fetcher.py       # yfinance data downloader & feature builder
│   │       └── indicators.py         # Close-derived RSI, MACD, Bollinger Bands & indicator calculations
│   ├── saved_models/                 # Serialized Keras models (.keras), scalers (.pkl), metadata (.json)
│   ├── requirements.txt              # FastAPI, Uvicorn, TensorFlow, SQLAlchemy, psycopg2-binary, ta, yfinance
│   └── .env.example                  # DATABASE_URL=postgresql://user:pass@localhost:5432/stock_db
└── frontend/                         # React + Vite + Tailwind CSS dashboard
    ├── src/
    │   ├── api/                      # Axios API client for FastAPI endpoints
    │   ├── components/               # Navbar, StockSearch, StockHeader, PriceChart, IndicatorCharts, ForecastCard, MetricsCard, Watchlist, PredictionHistory
    │   ├── pages/                    # Dashboard page
    │   └── App.jsx
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
```

---

## ✨ Features

* **🤖 Bidirectional LSTM (Bi-LSTM) Only**: Stacked Bi-LSTM layers with Dropout, BatchNormalization, Huber loss, and Adam optimizer.
* **🔒 Zero Data Leakage**: Features are 100% Close-derived (EMA, SMA, MACD, RSI, Bollinger Bands). Autoregressive multi-step forecasting re-calculates features dynamically without inventing fake Open/High/Low/Volume parameters.
* **📅 US Market Trading Calendar**: Uses `pandas.tseries.holiday.USFederalHolidayCalendar` with `CustomBusinessDay` to guarantee returned forecast dates correspond strictly to actual market trading sessions (skipping weekends & exchange holidays).
* **📊 Multi-Horizon Forecasts**:
  * **1 Trading Day**
  * **7 Trading Days**
  * **30 Trading Days**
* **🎲 Monte Carlo Dropout Uncertainty**: 50 stochastic forward passes per forecast step to calculate 90% confidence bounds (`confidence_lower`, `confidence_upper`).
* **🎯 Dynamically Evaluated Metrics**: Held-out test set evaluation (RMSE, MAE, MAPE, $R^2$, Directional Accuracy). Never hard-coded.
* **🐘 PostgreSQL Database Persistence**:
  * **Watchlist**: Save & track favorite stock tickers.
  * **Prediction History**: Log all generated forecasts and evaluate actual vs predicted prices as future session data becomes available.

---

## 🚀 Setup & Execution

### 1. Backend (FastAPI + PostgreSQL)

```bash
# Enter backend directory
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure PostgreSQL connection in .env
cp .env.example .env
# Set DATABASE_URL=postgresql://username:password@localhost:5432/stock_db

# Run FastAPI server
uvicorn backend.app.main:app --reload --port 8000
```

* Swagger API documentation available at: `http://localhost:8000/docs`

### 2. Frontend (React + Vite + Tailwind CSS)

```bash
# Enter frontend directory
cd frontend

# Install dependencies
npm install

# Run Vite development server
npm run dev
```

* Open browser at: `http://localhost:3000`

---

## 📡 REST API Specifications

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/stock/{ticker}/info` | Company info, current quote, 52W high/low |
| `GET` | `/api/stock/{ticker}/history` | OHLCV historical price history |
| `GET` | `/api/stock/{ticker}/indicators` | RSI, MACD, and Bollinger Bands indicators |
| `POST` | `/api/stock/{ticker}/train` | Fit Bi-LSTM model & compute test metrics |
| `GET` | `/api/stock/{ticker}/predict?horizon=7` | Multi-step forecast (horizon = 1, 7, or 30 trading days) |
| `GET` | `/api/stock/{ticker}/analysis` | Aggregated dashboard dataset |
| `GET` / `POST` / `DELETE` | `/api/watchlist` | PostgreSQL Watchlist CRUD |
| `GET` | `/api/history` | PostgreSQL Prediction History & Error Evaluation Logs |
