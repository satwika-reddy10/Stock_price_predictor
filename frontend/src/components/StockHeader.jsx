import React from 'react';
import { ArrowUpRight, ArrowDownRight, BookmarkPlus, BookmarkCheck, Building2, Calendar } from 'lucide-react';

export default function StockHeader({ info, onToggleWatchlist, inWatchlist }) {
  if (!info) return null;

  const isPositive = (info.change || 0) >= 0;

  return (
    <div className="glass-card p-6 sm:p-7 relative overflow-hidden">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Left: Ticker & Metadata */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-mocha-950 tracking-tight">
              {info.ticker}
            </h1>
            <span className="text-xs sm:text-sm font-medium text-mocha-700 bg-mocha-100/80 border border-mocha-200 px-3 py-1 rounded-full">
              {info.name}
            </span>
            <button
              onClick={onToggleWatchlist}
              className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 text-xs font-mono font-medium ${
                inWatchlist
                  ? 'bg-matcha-300/40 border-matcha-400 text-matcha-900 shadow-sm'
                  : 'bg-white hover:bg-mocha-50 border-mocha-200 text-mocha-600 hover:text-mocha-900'
              }`}
              title={inWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
            >
              {inWatchlist ? (
                <>
                  <BookmarkCheck className="w-4 h-4 text-matcha-700" />
                  <span className="text-[11px] text-matcha-800 hidden sm:inline">Saved</span>
                </>
              ) : (
                <>
                  <BookmarkPlus className="w-4 h-4 text-mocha-500" />
                  <span className="text-[11px] text-mocha-600 hidden sm:inline">Watchlist</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-mocha-500 font-sans">
            <span className="flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-mocha-400" />
              {info.sector || 'Equities'} · {info.industry || 'Market Stock'}
            </span>
            {info.last_updated && (
              <span className="flex items-center gap-1 text-mocha-400 font-mono text-[11px]">
                <Calendar className="w-3 h-3" />
                Updated: {info.last_updated}
              </span>
            )}
          </div>
        </div>

        {/* Right: Price & Key Metrics */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between lg:justify-end gap-6 sm:gap-8 pt-4 lg:pt-0 border-t lg:border-t-0 border-mocha-200/60">
          <div>
            <div className="text-[11px] font-mono text-mocha-500 uppercase tracking-wider font-semibold">
              Current Quote
            </div>
            <div className="font-mono text-3xl sm:text-4xl font-bold text-mocha-950 mt-1 num">
              {info.current_price != null ? `$${info.current_price.toFixed(2)}` : 'N/A'}
            </div>
            {info.change != null && info.change_pct != null && (
              <div
                className={`font-mono text-xs font-semibold inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg mt-1.5 ${
                  isPositive
                    ? 'bg-matcha-100 text-matcha-800 border border-matcha-300'
                    : 'bg-blush-100 text-blush-700 border border-blush-200'
                }`}
              >
                {isPositive ? <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" /> : <ArrowDownRight className="w-3.5 h-3.5 stroke-[2.5]" />}
                <span>
                  {isPositive ? '+' : ''}
                  {info.change.toFixed(2)} ({isPositive ? '+' : ''}
                  {info.change_pct.toFixed(2)}%)
                </span>
              </div>
            )}
          </div>

          {/* Quick stats grid */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs font-mono border-l-0 sm:border-l border-mocha-200/80 sm:pl-6 pt-2 sm:pt-0">
            <div>
              <span className="text-mocha-500">Market Cap: </span>
              <span className="text-mocha-900 font-bold ml-1">
                {info.market_cap ? `$${(info.market_cap / 1e9).toFixed(2)}B` : 'N/A'}
              </span>
            </div>
            <div>
              <span className="text-mocha-500">P/E Ratio: </span>
              <span className="text-mocha-900 font-bold ml-1">
                {info.pe_ratio ? info.pe_ratio.toFixed(2) : 'N/A'}
              </span>
            </div>
            <div>
              <span className="text-mocha-500">52W High: </span>
              <span className="text-mocha-900 font-bold ml-1">
                ${info['52w_high']?.toFixed(2) || 'N/A'}
              </span>
            </div>
            <div>
              <span className="text-mocha-500">52W Low: </span>
              <span className="text-mocha-900 font-bold ml-1">
                ${info['52w_low']?.toFixed(2) || 'N/A'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
