import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import StockSearch from '../components/StockSearch';
import StockHeader from '../components/StockHeader';
import PriceChart from '../components/PriceChart';
import IndicatorCharts from '../components/IndicatorCharts';
import ForecastCard from '../components/ForecastCard';
import MetricsCard from '../components/MetricsCard';
import Watchlist from '../components/Watchlist';
import PredictionHistory from '../components/PredictionHistory';

import {
  getStockAnalysis,
  trainStockModel,
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  getPredictionHistory,
} from '../api/stockApi';

export default function Dashboard() {
  const [currentTicker, setCurrentTicker] = useState('AAPL');
  const [loading, setLoading] = useState(false);
  const [training, setTraining] = useState(false);
  const [trainStatus, setTrainStatus] = useState('');
  const [error, setError] = useState('');

  // Dashboard Data State
  const [analysisData, setAnalysisData] = useState(null);
  const [watchlist, setWatchlist] = useState([]);
  const [historyLogs, setHistoryLogs] = useState([]);

  // Fetch initial watchlist and prediction history
  useEffect(() => {
    fetchWatchlist();
    fetchHistoryLogs('AAPL');
    loadStockData('AAPL');
  }, []);

  const fetchWatchlist = async () => {
    try {
      const data = await getWatchlist();
      setWatchlist(data);
    } catch (err) {
      console.warn('Watchlist fetch failed:', err);
    }
  };

  const fetchHistoryLogs = async (ticker) => {
    try {
      const data = await getPredictionHistory(ticker, 20);
      setHistoryLogs(data);
    } catch (err) {
      console.warn('Prediction history fetch failed:', err);
    }
  };

  const loadStockData = async (ticker) => {
    setLoading(true);
    setError('');
    setTrainStatus('');
    try {
      const data = await getStockAnalysis(ticker);
      setAnalysisData(data);
      setCurrentTicker(ticker);
      fetchHistoryLogs(ticker);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || `Failed to fetch data for ${ticker}`);
    } finally {
      setLoading(false);
    }
  };

  const handleTrainModel = async () => {
    if (!currentTicker) return;
    setTraining(true);
    setTrainStatus('Training Bidirectional LSTM model on historical data. Please wait...');
    try {
      const res = await trainStockModel(currentTicker, 80);
      setTrainStatus(`Model trained successfully in ${res.epochs_run} epochs!`);
      // Refresh analysis data with new model forecasts
      await loadStockData(currentTicker);
    } catch (err) {
      setTrainStatus(`Training failed: ${err.response?.data?.detail || err.message}`);
    } finally {
      setTraining(false);
    }
  };

  const handleToggleWatchlist = async () => {
    if (!currentTicker) return;
    const inList = watchlist.some((w) => w.ticker === currentTicker);
    try {
      if (inList) {
        await removeFromWatchlist(currentTicker);
      } else {
        await addToWatchlist(currentTicker, 'Tracked stock');
      }
      fetchWatchlist();
    } catch (err) {
      console.error('Watchlist toggle failed:', err);
    }
  };

  const inWatchlist = watchlist.some((w) => w.ticker === currentTicker);

  return (
    <div className="min-h-screen bg-[#070c14] text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Search Bar Component */}
        <StockSearch onSearch={loadStockData} loading={loading} />

        {/* Global Error Banner */}
        {error && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-300 font-mono text-xs">
            ⚠️ {error}
          </div>
        )}

        {/* Loading Indicator */}
        {loading && !analysisData && (
          <div className="text-center py-20 font-mono text-sky-400 text-sm flex items-center justify-center gap-2">
            <div className="w-5 h-5 border-2 border-sky-400 border-t-transparent rounded-full animate-spin"></div>
            <span>Downloading stock history & generating Bi-LSTM signals...</span>
          </div>
        )}

        {analysisData && (
          <>
            {/* Header Quote */}
            <StockHeader
              info={analysisData.info}
              onToggleWatchlist={handleToggleWatchlist}
              inWatchlist={inWatchlist}
            />

            {/* Row 1: Historical Price Chart & Indicators */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <PriceChart history={analysisData.price_history} />
              <IndicatorCharts indicators={analysisData.indicators} />
            </div>

            {/* Row 2: Bi-LSTM Forecast & Metrics */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <ForecastCard
                  forecast1d={analysisData.forecast_1d}
                  forecast7d={analysisData.forecast_7d}
                  forecast30d={analysisData.forecast_30d}
                  onTrain={handleTrainModel}
                  training={training}
                  trainStatus={trainStatus}
                />
              </div>
              <div>
                <MetricsCard metrics={analysisData.metrics} />
              </div>
            </div>

            {/* Row 3: Watchlist & Prediction History */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Watchlist
                watchlist={watchlist}
                onSelectTicker={loadStockData}
                onRemove={async (t) => {
                  await removeFromWatchlist(t);
                  fetchWatchlist();
                }}
                onAdd={async (t, notes) => {
                  await addToWatchlist(t, notes);
                  fetchWatchlist();
                }}
              />
              <PredictionHistory historyLogs={historyLogs} />
            </div>
          </>
        )}
      </main>

      <footer className="border-t border-sky-500/10 py-6 text-center text-xs font-mono text-slate-500 bg-[#070c14]">
        <div className="max-w-7xl mx-auto px-4">
          Deep Learning-Based Stock Price Forecasting System · College Major Project · FastAPI + PostgreSQL + React
        </div>
      </footer>
    </div>
  );
}
