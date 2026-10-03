import React, { useState } from 'react';
import { Search } from 'lucide-react';

export default function StockSearch({ onSearch, loading }) {
  const [ticker, setTicker] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (ticker.trim()) {
      onSearch(ticker.trim().toUpperCase());
    }
  };

  const quickTickers = ['AAPL', 'MSFT', 'NVDA', 'TSLA', 'AMZN'];

  return (
    <div className="bg-[#0d1520] border border-sky-500/10 rounded-2xl p-6 shadow-xl relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-sky-400/40 to-transparent"></div>
      
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            Stock Symbol Lookup
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Analyze historical market data, compute indicators, and generate Bi-LSTM forecasts.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <input
              type="text"
              value={ticker}
              onChange={(e) => setTicker(e.target.value)}
              placeholder="e.g. AAPL"
              maxLength={8}
              className="w-full bg-[#070c14] border border-sky-500/20 focus:border-sky-400 text-slate-100 font-mono text-sm px-4 py-2.5 rounded-xl outline-none transition uppercase placeholder:text-slate-600"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !ticker.trim()}
            className="px-5 py-2.5 bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-[#070c14] font-mono font-bold text-xs rounded-xl flex items-center gap-2 transition cursor-pointer shadow-lg shadow-sky-500/20"
          >
            <Search className="w-4 h-4" />
            <span>ANALYZE</span>
          </button>
        </form>
      </div>

      <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-800/60">
        <span className="text-xs font-mono text-slate-500 uppercase tracking-wider">Quick Select:</span>
        <div className="flex flex-wrap gap-1.5">
          {quickTickers.map((t) => (
            <button
              key={t}
              onClick={() => {
                setTicker(t);
                onSearch(t);
              }}
              className="px-3 py-1 bg-[#070c14] hover:bg-sky-500/15 border border-sky-500/15 text-slate-300 font-mono text-xs rounded-lg transition"
            >
              {t}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
