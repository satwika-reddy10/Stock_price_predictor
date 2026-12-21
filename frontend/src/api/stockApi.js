import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getStockQuotes = async (tickers, signal) => {
  const query = Array.isArray(tickers) ? tickers.join(',') : tickers;
  const res = await api.get(`/stock/quotes?tickers=${encodeURIComponent(query)}`, { signal });
  return res.data;
};

export const getStockInfo = async (ticker, signal) => {
  const res = await api.get(`/stock/${encodeURIComponent(ticker)}/info`, { signal });
  return res.data;
};

export const getStockHistory = async (ticker, days = 90, signal) => {
  const res = await api.get(`/stock/${encodeURIComponent(ticker)}/history?days=${days}`, { signal });
  return res.data;
};

export const getStockIndicators = async (ticker, days = 90, signal) => {
  const res = await api.get(`/stock/${encodeURIComponent(ticker)}/indicators?days=${days}`, { signal });
  return res.data;
};

export const trainStockModel = async (ticker, epochs = 80) => {
  const res = await api.post(`/stock/${encodeURIComponent(ticker)}/train`, { epochs }, { timeout: 300000 });
  return res.data;
};

export const getStockForecast = async (ticker, horizon = 7, signal) => {
  const res = await api.get(`/stock/${encodeURIComponent(ticker)}/predict?horizon=${horizon}`, { signal });
  return res.data;
};

export const getStockAnalysis = async (ticker, signal) => {
  const res = await api.get(`/stock/${encodeURIComponent(ticker)}/analysis`, { signal });
  return res.data;
};

export const getWatchlist = async (signal) => {
  const res = await api.get('/watchlist', { signal });
  return res.data;
};

export const addToWatchlist = async (ticker, notes = '') => {
  const res = await api.post('/watchlist', { ticker, notes });
  return res.data;
};

export const removeFromWatchlist = async (ticker) => {
  await api.delete(`/watchlist/${encodeURIComponent(ticker)}`);
};

export const getPredictionHistory = async (ticker = null, limit = 50, signal) => {
  const url = ticker
    ? `/history?ticker=${encodeURIComponent(ticker)}&limit=${limit}`
    : `/history?limit=${limit}`;
  const res = await api.get(url, { signal });
  return res.data;
};

export default api;
