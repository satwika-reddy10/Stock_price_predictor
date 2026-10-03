import React, { useState } from 'react';
import { Bookmark, Trash2, Plus, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function Watchlist({ watchlist, onSelectTicker, onRemove, onAdd }) {
  const [newTicker, setNewTicker] = useState('');
  const [notes, setNotes] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (newTicker.trim()) {
      onAdd(newTicker.trim().toUpperCase(), notes.trim());
      setNewTicker('');
      setNotes('');
    }
  };

  return (
    <div className="bg-[#0d1520] border border-sky-500/10 rounded-2xl p-6 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Bookmark className="w-4 h-4 text-amber-400" />
          <h3 className="font-mono text-xs text-slate-400 uppercase tracking-widest">
            POSTGRESQL WATCHLIST ({watchlist.length})
          </h3>
        </div>
      </div>

      <form onSubmit={handleAdd} className="flex gap-2 mb-4">
        <input
          type="text"
          value={newTicker}
          onChange={(e) => setNewTicker(e.target.value)}
          placeholder="Ticker (e.g. NVDA)"
          maxLength={8}
          className="bg-[#070c14] border border-slate-800 text-slate-100 font-mono text-xs px-3 py-2 rounded-xl outline-none focus:border-amber-400/50 uppercase w-32"
        />
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Notes (optional)"
          className="bg-[#070c14] border border-slate-800 text-slate-100 font-mono text-xs px-3 py-2 rounded-xl outline-none focus:border-amber-400/50 flex-1 hidden sm:block"
        />
        <button
          type="submit"
          disabled={!newTicker.trim()}
          className="px-3 py-2 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-400 font-mono text-xs font-bold rounded-xl flex items-center gap-1 transition disabled:opacity-50 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>ADD</span>
        </button>
      </form>

      {watchlist.length === 0 ? (
        <div className="text-center py-6 text-xs font-mono text-slate-500 border border-dashed border-slate-800 rounded-xl">
          Your watchlist is empty. Add stock tickers to track them.
        </div>
      ) : (
        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {watchlist.map((item) => {
            const isPos = (item.change_pct || 0) >= 0;
            return (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 bg-[#070c14] border border-slate-800/80 hover:border-sky-500/30 rounded-xl transition group"
              >
                <div
                  onClick={() => onSelectTicker(item.ticker)}
                  className="cursor-pointer flex-1 flex items-center justify-between pr-4"
                >
                  <div>
                    <span className="font-mono text-sm font-bold text-sky-400 group-hover:text-sky-300">
                      {item.ticker}
                    </span>
                    {item.notes && <span className="text-[11px] text-slate-500 ml-2 font-mono">{item.notes}</span>}
                  </div>

                  {item.current_price && (
                    <div className="text-right font-mono">
                      <div className="text-xs font-bold text-slate-200">${item.current_price.toFixed(2)}</div>
                      <div className={`text-[10px] flex items-center justify-end ${isPos ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {isPos ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                        {isPos ? '+' : ''}{item.change_pct?.toFixed(2)}%
                      </div>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => onRemove(item.ticker)}
                  className="text-slate-600 hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-500/10 transition cursor-pointer"
                  title="Remove from watchlist"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
