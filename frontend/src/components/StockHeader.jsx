import React from 'react';
import { ArrowUpRight, ArrowDownRight, BookmarkPlus, BookmarkCheck } from 'lucide-react';

export default function StockHeader({ info, onToggleWatchlist, inWatchlist }) {
  if (!info) return null;

  const isPositive = (info.change || 0) >= 0;

  return (
    <div className="bg-[#0d1520] border border-sky-500/10 rounded-2xl p-6 shadow-xl relative">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-mono text-3xl font-bold text-sky-400">{info.ticker}</h1>
            <span className="text-sm font-medium text-slate-400 bg-[#070c14] border border-slate-800 px-3 py-1 rounded-full">
              {info.name}
            </span>
            <button
              onClick={onToggleWatchlist}
              className={`p-2 rounded-xl border transition cursor-pointer ${
                inWatchlist
                  ? 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                  : 'bg-[#070c14] border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
              title={inWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
            >
              {inWatchlist ? <BookmarkCheck className="w-4 h-4" /> : <BookmarkPlus className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-xs text-slate-500 mt-2 font-mono">
            {info.sector} · {info.industry} · Updated: {info.last_updated}
          </p>
        </div>

        <div className="flex items-end justify-between lg:justify-end gap-8">
          <div>
            <div className="text-xs font-mono text-slate-500 uppercase tracking-wider">Current Price</div>
            <div className="font-mono text-3xl font-bold text-slate-100 mt-1">
              ${info.current_price?.toFixed(2)}
            </div>
            <div
              className={`font-mono text-xs font-semibold flex items-center gap-1 mt-1 ${
                isPositive ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {isPositive ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
              <span>
                {isPositive ? '+' : ''}
                {info.change?.toFixed(2)} ({isPositive ? '+' : ''}
                {info.change_pct?.toFixed(2)}%)
              </span>
            </div>
          </div>

          <div className="hidden sm:grid grid-cols-2 gap-x-6 gap-y-2 text-xs font-mono border-l border-slate-800/80 pl-6">
            <div>
              <span className="text-slate-500">Market Cap: </span>
              <span className="text-slate-300 font-bold">
                {info.market_cap ? `$${(info.market_cap / 1e9).toFixed(2)}B` : 'N/A'}
              </span>
            </div>
            <div>
              <span className="text-slate-500">P/E Ratio: </span>
              <span className="text-slate-300 font-bold">{info.pe_ratio ? info.pe_ratio.toFixed(2) : 'N/A'}</span>
            </div>
            <div>
              <span className="text-slate-500">52W High: </span>
              <span className="text-slate-300 font-bold">${info['52w_high']?.toFixed(2) || 'N/A'}</span>
            </div>
            <div>
              <span className="text-slate-500">52W Low: </span>
              <span className="text-slate-300 font-bold">${info['52w_low']?.toFixed(2) || 'N/A'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
