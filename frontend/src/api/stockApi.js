import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getStockInfo = async (ticker) => {
  const res = await api.get(`/stock/${ticker}/info`);
  return res.data;
};

export const getStockHistory = async (ticker, days = 90) => {
  const res = await api.get(`/stock/${ticker}/history?days=${days}`);
  return res.data;
};

export const getStockIndicators = async (ticker, days = 90) => {
  const res = await api.get(`/stock/${ticker}/indicators?days=${days}`);
  return res.data;
};

export const trainStockModel = async (ticker, epochs = 80) => {
  const res = await api.post(`/stock/${ticker}/train`, { epochs });
  return res.data;
};

export const getStockForecast = async (ticker, horizon = 7) => {
  const res = await api.get(`/stock/${ticker}/predict?horizon=${horizon}`);
  return res.data;
};

export const getStockAnalysis = async (ticker) => {
  const res = await api.get(`/stock/${ticker}/analysis`);
  return res.data;
};

export const getWatchlist = async () => {
  const res = await api.get('/watchlist');
  return res.data;
};

export const addToWatchlist = async (ticker, notes = '') => {
  const res = await api.post('/watchlist', { ticker, notes });
  return res.data;
};

export const removeFromWatchlist = async (ticker) => {
  await api.delete(`/watchlist/${ticker}`);
};

export const getPredictionHistory = async (ticker = null, limit = 50) => {
  const url = ticker ? `/history?ticker=${ticker}&limit=${limit}` : `/history?limit=${limit}`;
  const res = await api.get(url);
  return res.data;
};

export default api;
