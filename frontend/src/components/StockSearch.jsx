import React, { useState } from 'react';
import { Search, Sparkles, ArrowRight } from 'lucide-react';

export default function StockSearch({
  onSearch,
  loading = false,
  compact = false,
  placeholder = "Search ticker, e.g. AAPL, NVDA, TSLA...",
  initialValue = "",
}) {
  const [ticker, setTicker] = useState(initialValue);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanTicker = ticker.trim().toUpperCase();
    if (cleanTicker) {
      onSearch(cleanTicker);
      if (compact) {
        setTicker('');
      }
    }
  };

  const quickTickers = ['AAPL', 'NVDA', 'MSFT', 'TSLA', 'AMZN', 'GOOGL', 'META', 'AMD'];

  if (compact) {
    return (
      <form onSubmit={handleSubmit} className="flex items-center gap-2 w-full max-w-md">
        <div className="relative flex-1">
          <input
            type="text"
            value={ticker}
            onChange={(e) => setTicker(e.target.value)}
            placeholder={placeholder}
            maxLength={10}
            className="w-full bg-white border border-mocha-200 focus:border-matcha-500 focus:ring-2 focus:ring-matcha-300/40 text-mocha-900 font-mono text-xs px-3.5 py-2 rounded-xl outline-none transition uppercase placeholder:text-mocha-400 shadow-sm"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !ticker.trim()}
          className="px-4 py-2 bg-matcha-300 hover:bg-matcha-400 active:bg-matcha-500 disabled:opacity-50 text-mocha-950 font-mono font-bold text-xs rounded-xl flex items-center gap-1.5 transition cursor-pointer shadow-sm shadow-matcha-300/30"
        >
          {loading ? (
            <div className="w-3.5 h-3.5 border-2 border-mocha-950 border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <Search className="w-3.5 h-3.5 stroke-[2.2]" />
          )}
          <span>GO</span>
        </button>
      </form>
    );
  }

  return (
    <div className="glass-card-elevated p-6 sm:p-8 relative overflow-hidden">
      {/* Decorative top subtle accent bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-matcha-300 via-blush-200 to-matcha-300"></div>

      <div className="max-w-3xl mx-auto text-center space-y-3 mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-matcha-100 text-matcha-800 text-xs font-medium border border-matcha-200">
          <Sparkles className="w-3.5 h-3.5 text-matcha-600" />
          <span>Instant Bi-LSTM Market Analytics</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-serif font-medium text-mocha-900 tracking-tight">
          Explore Any Stock Symbol
        </h2>
        <p className="text-xs sm:text-sm text-mocha-600 max-w-xl mx-auto">
          Retrieve live market quotes, computed technical indicators, and autoregressive multi-horizon neural forecasts.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center gap-2.5 p-2 bg-mocha-50/80 rounded-2xl border border-mocha-200/90 shadow-inner">
          <div className="relative flex-1 w-full">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-mocha-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={ticker}
              onChange={(e) => setTicker(e.target.value)}
              placeholder="Enter ticker (e.g. AAPL, NVDA, MSFT)"
              maxLength={10}
              className="w-full bg-white border border-mocha-200 focus:border-matcha-500 focus:ring-2 focus:ring-matcha-300/40 text-mocha-900 font-mono text-sm pl-11 pr-4 py-3 rounded-xl outline-none transition uppercase placeholder:text-mocha-400 shadow-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !ticker.trim()}
            className="w-full sm:w-auto px-6 py-3 bg-matcha-300 hover:bg-matcha-400 active:bg-matcha-500 disabled:opacity-50 text-mocha-950 font-mono font-bold text-xs tracking-wider rounded-xl flex items-center justify-center gap-2 transition cursor-pointer shadow-soft shadow-matcha-300/40"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-mocha-950 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <span>ANALYZE</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Quick Select Tickers */}
      <div className="max-w-2xl mx-auto flex flex-wrap items-center justify-center gap-2 mt-5 pt-4 border-t border-mocha-200/60">
        <span className="text-xs font-mono text-mocha-500 uppercase tracking-wider mr-1">
          Trending Tickers:
        </span>
        <div className="flex flex-wrap gap-1.5 justify-center">
          {quickTickers.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTicker(t);
                onSearch(t);
              }}
              className="px-3 py-1 bg-white hover:bg-matcha-100/90 active:bg-matcha-200 border border-mocha-200/90 hover:border-matcha-300 text-mocha-800 font-mono text-xs font-semibold rounded-lg transition-all cursor-pointer shadow-sm hover:scale-105"
            >
              ${t}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
