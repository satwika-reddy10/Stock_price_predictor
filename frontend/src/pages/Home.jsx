import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import StockSearch from '../components/StockSearch';
import { useRouter } from '../router';
import { getWatchlist, getStockQuotes } from '../api/stockApi';
import {
  Cpu,
  ShieldCheck,
  Database,
  ArrowRight,
  Activity,
  Bookmark,
  Sparkles,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';

const FEATURED_STOCKS = [
  { ticker: 'NVDA', name: 'NVIDIA Corporation', sector: 'Semiconductors' },
  { ticker: 'AAPL', name: 'Apple Inc.', sector: 'Consumer Electronics' },
  { ticker: 'MSFT', name: 'Microsoft Corporation', sector: 'Software & Cloud' },
  { ticker: 'TSLA', name: 'Tesla, Inc.', sector: 'Automotive & Clean Energy' },
];

export default function Home() {
  const { navigate } = useRouter();
  const [watchlist, setWatchlist] = useState([]);
  const [loadingWatchlist, setLoadingWatchlist] = useState(true);
  const [watchlistError, setWatchlistError] = useState('');
  const [quotes, setQuotes] = useState({});
  const [loadingQuotes, setLoadingQuotes] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    const loadHomeData = async () => {
      setLoadingWatchlist(true);
      setLoadingQuotes(true);
      setWatchlistError('');

      const tickers = FEATURED_STOCKS.map((s) => s.ticker);
      await Promise.allSettled([
        getWatchlist(controller.signal)
          .then((data) => {
            if (!controller.signal.aborted) setWatchlist(data || []);
          })
          .catch((err) => {
            if (!controller.signal.aborted && err.name !== 'CanceledError') {
              console.warn('Watchlist fetch failed:', err);
              setWatchlistError('Could not load saved watchlist from backend.');
            }
          })
          .finally(() => {
            if (!controller.signal.aborted) setLoadingWatchlist(false);
          }),

        getStockQuotes(tickers, controller.signal)
          .then((data) => {
            if (!controller.signal.aborted && Array.isArray(data)) {
              const map = {};
              data.forEach((q) => {
                map[q.ticker] = q;
              });
              setQuotes(map);
            }
          })
          .catch((err) => {
            if (!controller.signal.aborted && err.name !== 'CanceledError') {
              console.warn('Featured quotes fetch failed:', err);
            }
          })
          .finally(() => {
            if (!controller.signal.aborted) setLoadingQuotes(false);
          }),
      ]);
    };

    loadHomeData();
    return () => controller.abort();
  }, []);

  const handleSearch = (ticker) => {
    if (ticker) {
      navigate(`/stock/${ticker.toUpperCase()}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between selection:bg-matcha-300/40 selection:text-mocha-950">
      {/* Top Navbar */}
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12 sm:space-y-16">
        {/* Hero Section */}
        <section className="text-center max-w-4xl mx-auto space-y-6 pt-4 sm:pt-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-mocha-200/90 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-matcha-500 animate-pulse"></span>
            <span className="text-xs font-mono font-medium text-mocha-700">
              Deep Learning Stock Forecasting Terminal
            </span>
            <span className="px-2 py-0.5 rounded-full bg-blush-200 text-blush-700 text-[10px] font-bold">
              v1.0
            </span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-semibold text-mocha-950 tracking-tight leading-[1.1]">
            Intelligent stock prediction with{' '}
            <span className="relative inline-block">
              <span className="relative z-10 underline decoration-matcha-300 decoration-wavy decoration-2">
                Bi-LSTM
              </span>
            </span>{' '}
            networks
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-mocha-600 max-w-2xl mx-auto leading-relaxed font-sans">
            Autoregressive multi-horizon forecasting for 1, 7, and 30 trading days.
            Evaluated with Monte Carlo uncertainty estimation and verified against PostgreSQL settlement records.
          </p>
        </section>

        {/* Central Search Component */}
        <section className="max-w-3xl mx-auto">
          <StockSearch onSearch={handleSearch} />
        </section>

        {/* Popular Showcase Tickers */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-matcha-500"></div>
              <h2 className="font-mono text-xs font-bold text-mocha-600 uppercase tracking-wider">
                FEATURED EQUITIES
              </h2>
            </div>
            <span className="text-xs text-mocha-500 font-sans">Click to inspect live forecast</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURED_STOCKS.map((stock) => {
              const live = quotes[stock.ticker];
              const hasPrice = live && live.current_price != null;
              const isPos = live && (live.change_pct ?? 0) >= 0;
              return (
                <div
                  key={stock.ticker}
                  onClick={() => handleSearch(stock.ticker)}
                  className="glass-card p-5 hover:border-matcha-400 hover:shadow-matcha-glow hover:-translate-y-1 transition-all cursor-pointer group"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-lg font-bold text-mocha-950 group-hover:text-matcha-700 transition">
                          ${stock.ticker}
                        </span>
                        {loadingQuotes ? (
                          <span className="h-4 w-12 rounded bg-mocha-100 animate-pulse" />
                        ) : hasPrice ? (
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                            isPos
                              ? 'bg-matcha-100 text-matcha-800 border border-matcha-300'
                              : 'bg-blush-100 text-blush-700 border border-blush-200'
                          }`}>
                            {isPos ? '+' : ''}{live.change_pct?.toFixed(2)}%
                          </span>
                        ) : null}
                      </div>
                      <div className="text-xs text-mocha-600 mt-1 font-sans line-clamp-1">
                        {stock.name}
                      </div>
                    </div>
                    <div className="p-1.5 rounded-lg bg-mocha-100/70 group-hover:bg-matcha-300 transition text-mocha-700 group-hover:text-mocha-950">
                      <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-mocha-100 flex items-center justify-between text-xs font-mono">
                    <span className="text-mocha-400 truncate pr-2">{stock.sector}</span>
                    {loadingQuotes ? (
                      <span className="h-4 w-14 rounded bg-mocha-100 animate-pulse shrink-0" />
                    ) : (
                      <span className="font-bold text-mocha-900 num shrink-0">
                        {hasPrice ? `$${live.current_price.toFixed(2)}` : '—'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* PostgreSQL Watchlist Preview */}
        {(loadingWatchlist || watchlist.length > 0 || watchlistError) && (
          <section className="glass-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-matcha-600 fill-current" />
                <h3 className="font-mono text-xs font-bold text-mocha-800 uppercase tracking-wider">
                  SAVED WATCHLIST {loadingWatchlist ? '' : `(${watchlist.length} TICKERS)`}
                </h3>
              </div>
              <span className="text-xs text-mocha-500 font-sans">Synced with PostgreSQL database</span>
            </div>

            {loadingWatchlist ? (
              <div className="flex items-center gap-2 text-xs font-mono text-mocha-500">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-matcha-600" />
                <span>Loading live watchlist quotes...</span>
              </div>
            ) : watchlistError ? (
              <p className="text-xs font-mono text-blush-700">{watchlistError}</p>
            ) : (
              <div className="flex flex-wrap gap-2.5">
                {watchlist.map((item) => (
                  <button
                    key={item.id || item.ticker}
                    onClick={() => handleSearch(item.ticker)}
                    className="px-4 py-2 bg-white hover:bg-matcha-100 border border-mocha-200 hover:border-matcha-400 rounded-xl text-mocha-800 font-mono text-xs font-semibold flex items-center gap-2 transition cursor-pointer shadow-sm hover:scale-105"
                  >
                    <span className="font-bold text-mocha-950">${item.ticker}</span>
                    {item.current_price != null && (
                      <span className="text-mocha-500 font-normal num">· ${item.current_price.toFixed(2)}</span>
                    )}
                    <ChevronRight className="w-3.5 h-3.5 text-mocha-400" />
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Technical Architecture Pillars */}
        <section className="space-y-6 pt-4">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blush-100 text-blush-700 text-xs font-semibold border border-blush-200">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Engine Architecture</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-mocha-950">
              Methodology Built for Financial Rigor
            </h2>
            <p className="text-xs sm:text-sm text-mocha-600">
              Constructed to prevent look-ahead bias and deliver realistic trading confidence intervals.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Card 1 */}
            <div className="glass-card p-6 space-y-3 border-t-4 border-t-matcha-300">
              <div className="w-10 h-10 rounded-xl bg-matcha-100 border border-matcha-300 flex items-center justify-center text-matcha-800">
                <Cpu className="w-5 h-5 stroke-[2.2]" />
              </div>
              <h3 className="font-serif text-base font-semibold text-mocha-900">
                Bidirectional LSTM
              </h3>
              <p className="text-xs text-mocha-600 leading-relaxed font-sans">
                Processes historical price trajectories forward and backward through stacked LSTM layers with BatchNormalization and Huber loss.
              </p>
            </div>

            {/* Card 2 */}
            <div className="glass-card p-6 space-y-3 border-t-4 border-t-blush-200">
              <div className="w-10 h-10 rounded-xl bg-blush-100 border border-blush-300 flex items-center justify-center text-blush-700">
                <ShieldCheck className="w-5 h-5 stroke-[2.2]" />
              </div>
              <h3 className="font-serif text-base font-semibold text-mocha-900">
                Zero Data Leakage
              </h3>
              <p className="text-xs text-mocha-600 leading-relaxed font-sans">
                Features are 100% Close-derived (EMA, MACD, RSI, Bollinger Bands). Autoregressive forecasting re-calculates indicators sequentially.
              </p>
            </div>

            {/* Card 3 */}
            <div className="glass-card p-6 space-y-3 border-t-4 border-t-matcha-400">
              <div className="w-10 h-10 rounded-xl bg-matcha-100 border border-matcha-300 flex items-center justify-center text-matcha-800">
                <Activity className="w-5 h-5 stroke-[2.2]" />
              </div>
              <h3 className="font-serif text-base font-semibold text-mocha-900">
                Monte Carlo Bounds
              </h3>
              <p className="text-xs text-mocha-600 leading-relaxed font-sans">
                Performs 50 stochastic forward passes at test time to compute empirical 90% confidence bands for risk-calibrated forecasting.
              </p>
            </div>

            {/* Card 4 */}
            <div className="glass-card p-6 space-y-3 border-t-4 border-t-mocha-400">
              <div className="w-10 h-10 rounded-xl bg-mocha-100 border border-mocha-300 flex items-center justify-center text-mocha-800">
                <Database className="w-5 h-5 stroke-[2.2]" />
              </div>
              <h3 className="font-serif text-base font-semibold text-mocha-900">
                PostgreSQL Ledger
              </h3>
              <p className="text-xs text-mocha-600 leading-relaxed font-sans">
                Persistent database records every generated forecast and evaluates error percentages against actual future settlement prices.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Aesthetic Footer */}
      <footer className="border-t border-mocha-200/80 bg-white/60 backdrop-blur-sm mt-16 py-8 text-center text-xs font-mono text-mocha-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-2">
          <div className="flex flex-wrap items-center justify-center gap-4 text-mocha-600 font-sans">
            <span>FastAPI Backend</span>
            <span>·</span>
            <span>Bidirectional LSTM Neural Network</span>
            <span>·</span>
            <span>PostgreSQL Persistence</span>
            <span>·</span>
            <span>React + Tailwind CSS</span>
          </div>
          <p className="text-[11px] text-mocha-400">
            Deep Learning-Based Stock Price Forecasting System · College Major Project
          </p>
        </div>
      </footer>
    </div>
  );
}
