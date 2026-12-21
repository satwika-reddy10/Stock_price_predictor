import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import StockSearch from '../components/StockSearch';
import StockHeader from '../components/StockHeader';
import PriceChart from '../components/PriceChart';
import IndicatorCharts from '../components/IndicatorCharts';
import ForecastCard from '../components/ForecastCard';
import MetricsCard from '../components/MetricsCard';
import Watchlist from '../components/Watchlist';
import PredictionHistory from '../components/PredictionHistory';
import { useRouter } from '../router';

import {
  getStockAnalysis,
  trainStockModel,
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  getPredictionHistory,
} from '../api/stockApi';
import { ArrowLeft, AlertTriangle } from 'lucide-react';

export default function StockPage({ ticker: propTicker }) {
  const { ticker: routeTicker, navigate } = useRouter();
  const activeTicker = (propTicker || routeTicker || 'AAPL').toUpperCase();

  const [loading, setLoading] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [training, setTraining] = useState(false);
  const [trainStatus, setTrainStatus] = useState('');
  const [trainError, setTrainError] = useState(false);
  const [error, setError] = useState('');
  const [watchlistError, setWatchlistError] = useState('');

  // Dashboard Data State
  const [analysisData, setAnalysisData] = useState(null);
  const [watchlist, setWatchlist] = useState([]);
  const [historyLogs, setHistoryLogs] = useState([]);

  const fetchWatchlist = useCallback(async (signal) => {
    try {
      const data = await getWatchlist(signal);
      if (!signal?.aborted) {
        setWatchlist(data || []);
        setWatchlistError('');
      }
    } catch (err) {
      if (!signal?.aborted && err.name !== 'CanceledError') {
        console.warn('Watchlist fetch failed:', err);
        setWatchlistError('Could not refresh watchlist.');
      }
    }
  }, []);

  const fetchHistoryLogs = useCallback(async (t, signal) => {
    try {
      const data = await getPredictionHistory(t, 20, signal);
      if (!signal?.aborted) {
        setHistoryLogs(data || []);
      }
    } catch (err) {
      if (!signal?.aborted && err.name !== 'CanceledError') {
        console.warn('Prediction history fetch failed:', err);
      }
    }
  }, []);

  const loadStockData = useCallback(async (t, signal) => {
    setLoading(true);
    setElapsedSec(0);
    setError('');
    setTrainStatus('');
    setTrainError(false);
    setAnalysisData(null);
    try {
      const data = await getStockAnalysis(t, signal);
      if (!signal?.aborted) {
        setAnalysisData(data);
      }
    } catch (err) {
      if (!signal?.aborted && err.name !== 'CanceledError') {
        const msg =
          err.code === 'ECONNABORTED'
            ? `Request for "${t}" timed out. Please try again.`
            : err.response?.data?.detail ||
              err.message ||
              `Unable to fetch market data and signals for "${t}". Please verify the symbol or try again.`;
        setError(msg);
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  // Fetch data in parallel whenever activeTicker changes (with cancellation guard)
  useEffect(() => {
    if (!activeTicker) return;
    const controller = new AbortController();
    setHistoryLogs([]);
    setWatchlistError('');
    loadStockData(activeTicker, controller.signal);
    fetchHistoryLogs(activeTicker, controller.signal);
    fetchWatchlist(controller.signal);
    return () => controller.abort();
  }, [activeTicker, loadStockData, fetchHistoryLogs, fetchWatchlist]);

  // Show live elapsed timer while fetching so user knows progress is active
  useEffect(() => {
    if (!loading) return;
    const timer = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [loading]);

  const handleTrainModel = async () => {
    if (!activeTicker) return;
    setTraining(true);
    setTrainError(false);
    setTrainStatus('Training Bidirectional LSTM neural network on historical trading sessions...');
    try {
      const res = await trainStockModel(activeTicker, 80);
      setTrainStatus(`Model converged successfully in ${res.epochs_run} epochs! Refreshing predictions...`);
      await Promise.all([
        loadStockData(activeTicker),
        fetchHistoryLogs(activeTicker),
      ]);
      setTrainStatus(`Model converged successfully in ${res.epochs_run} epochs!`);
    } catch (err) {
      setTrainError(true);
      setTrainStatus(`Training failed: ${err.response?.data?.detail || err.message}`);
    } finally {
      setTraining(false);
    }
  };

  const handleToggleWatchlist = async () => {
    if (!activeTicker) return;
    setWatchlistError('');
    const inList = watchlist.some((w) => w.ticker === activeTicker);
    try {
      if (inList) {
        await removeFromWatchlist(activeTicker);
      } else {
        await addToWatchlist(activeTicker, 'Tracked stock');
      }
      await fetchWatchlist();
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Watchlist update failed.';
      setWatchlistError(msg);
    }
  };

  const handleAddWatchlist = async (t, notes) => {
    await addToWatchlist(t, notes);
    await fetchWatchlist();
  };

  const handleRemoveWatchlist = async (t) => {
    setWatchlistError('');
    try {
      await removeFromWatchlist(t);
      await fetchWatchlist();
    } catch (err) {
      setWatchlistError(err.response?.data?.detail || err.message || 'Failed to remove ticker.');
    }
  };

  const handleSelectTicker = (newTicker) => {
    if (newTicker && newTicker.toUpperCase() !== activeTicker) {
      navigate(`/stock/${newTicker.toUpperCase()}`);
    }
  };

  const inWatchlist = watchlist.some((w) => w.ticker === activeTicker);

  return (
    <div className="min-h-screen flex flex-col justify-between selection:bg-matcha-300/40 selection:text-mocha-950">
      {/* Top Navbar with Back Button */}
      <Navbar showBack={true} title={`Equity: $${activeTicker}`} />

      {/* Subheader Toolbar: Quick Search & Navigation */}
      <div className="bg-white/80 backdrop-blur-md border-b border-mocha-200/80 px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={() => navigate('/')}
              className="px-3 py-1.5 rounded-xl bg-mocha-100/70 hover:bg-matcha-200/60 border border-mocha-200 text-mocha-800 text-xs font-mono font-medium flex items-center gap-1.5 transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Search</span>
            </button>
            <span className="text-xs font-mono text-mocha-400">/</span>
            <span className="text-xs font-mono font-bold text-mocha-900">${activeTicker}</span>
          </div>

          {/* Quick search input to switch stocks */}
          <div className="w-full sm:w-auto">
            <StockSearch
              compact={true}
              placeholder="Jump to ticker (e.g. MSFT)..."
              onSearch={handleSelectTicker}
              loading={loading}
            />
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Global Error Banner */}
        {error && (
          <div className="p-5 bg-blush-100 border border-blush-300 rounded-2xl text-blush-800 text-xs font-mono flex items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-blush-600 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={() => loadStockData(activeTicker)}
              className="px-3 py-1.5 bg-white border border-blush-300 text-blush-800 rounded-lg hover:bg-blush-200/60 transition cursor-pointer font-bold shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading Spinner */}
        {loading && !analysisData && (
          <div className="glass-card text-center py-24 space-y-4">
            <div className="w-10 h-10 border-[3px] border-matcha-400 border-t-mocha-900 rounded-full animate-spin mx-auto"></div>
            <div className="space-y-1.5">
              <p className="font-serif text-lg font-medium text-mocha-900">
                Fetching Market Data for ${activeTicker}...
              </p>
              <p className="text-xs font-mono text-mocha-500">
                Downloading OHLCV price history, computing RSI / MACD / Bollinger Bands & loading Bi-LSTM forecasts
              </p>
              {elapsedSec > 0 && (
                <p className="text-[11px] font-mono text-mocha-400">
                  Elapsed: {elapsedSec}s
                </p>
              )}
            </div>
          </div>
        )}

        {/* Watchlist Error Banner */}
        {watchlistError && (
          <div className="p-3.5 bg-blush-100 border border-blush-300 rounded-xl text-blush-800 text-xs font-mono flex items-center justify-between gap-2">
            <span>{watchlistError}</span>
            <button
              onClick={() => setWatchlistError('')}
              className="text-blush-700 hover:text-blush-900 font-bold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Loaded Stock Data */}
        {analysisData && (
          <>
            {/* Header Quote Card */}
            <StockHeader
              info={analysisData.info}
              onToggleWatchlist={handleToggleWatchlist}
              inWatchlist={inWatchlist}
            />

            {/* Row 1: Historical Price Chart & Technical Indicators */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <PriceChart history={analysisData.price_history} />
              <IndicatorCharts indicators={analysisData.indicators} />
            </div>

            {/* Row 2: Bi-LSTM Forecast Table & Test Set Evaluation Metrics */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <ForecastCard
                  forecast1d={analysisData.forecast_1d}
                  forecast7d={analysisData.forecast_7d}
                  forecast30d={analysisData.forecast_30d}
                  onTrain={handleTrainModel}
                  training={training}
                  trainStatus={trainStatus}
                  trainError={trainError}
                />
              </div>
              <div>
                <MetricsCard metrics={analysisData.metrics} />
              </div>
            </div>

            {/* Row 3: PostgreSQL Watchlist & Prediction History Logs */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Watchlist
                watchlist={watchlist}
                onSelectTicker={handleSelectTicker}
                onRemove={handleRemoveWatchlist}
                onAdd={handleAddWatchlist}
              />
              <PredictionHistory historyLogs={historyLogs} />
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-mocha-200/80 bg-white/60 backdrop-blur-sm mt-12 py-6 text-center text-xs font-mono text-mocha-500">
        <div className="max-w-7xl mx-auto px-4">
          Deep Learning-Based Stock Price Forecasting System · Bi-LSTM + PostgreSQL + FastAPI + React
        </div>
      </footer>
    </div>
  );
}
