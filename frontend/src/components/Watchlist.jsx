import React, { useState } from 'react';
import { Bookmark, Trash2, Plus, ArrowUpRight, ArrowDownRight, Layers } from 'lucide-react';

export default function Watchlist({ watchlist = [], onSelectTicker, onRemove, onAdd }) {
  const [newTicker, setNewTicker] = useState('');
  const [notes, setNotes] = useState('');
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState('');

  const handleAdd = async (e) => {
    e.preventDefault();
    const cleaned = newTicker.trim().toUpperCase();
    if (!cleaned || adding) return;
    setAdding(true);
    setAddError('');
    try {
      await onAdd(cleaned, notes.trim());
      setNewTicker('');
      setNotes('');
    } catch (err) {
      setAddError(err?.response?.data?.detail || err?.message || `Could not add "${cleaned}".`);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="glass-card p-6 relative">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-matcha-200 text-matcha-900 border border-matcha-300">
            <Bookmark className="w-3.5 h-3.5 fill-current" />
          </div>
          <div>
            <h3 className="font-mono text-xs text-mocha-900 font-bold uppercase tracking-wider">
              POSTGRESQL WATCHLIST ({watchlist.length})
            </h3>
            <p className="text-[11px] text-mocha-500">Stored portfolio tickers</p>
          </div>
        </div>
      </div>

      {/* Add Ticker Form */}
      <form onSubmit={handleAdd} className="flex gap-2 mb-4">
        <input
          type="text"
          value={newTicker}
          onChange={(e) => setNewTicker(e.target.value)}
          placeholder="Ticker (e.g. MSFT)"
          maxLength={8}
          className="bg-white border border-mocha-200 focus:border-matcha-500 focus:ring-1 focus:ring-matcha-300 text-mocha-900 font-mono text-xs px-3 py-2 rounded-xl outline-none uppercase w-32 shadow-sm placeholder:text-mocha-400"
        />
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Notes (optional)"
          className="bg-white border border-mocha-200 focus:border-matcha-500 focus:ring-1 focus:ring-matcha-300 text-mocha-900 font-mono text-xs px-3 py-2 rounded-xl outline-none flex-1 hidden sm:block shadow-sm placeholder:text-mocha-400"
        />
        <button
          type="submit"
          disabled={adding || !newTicker.trim()}
          className="px-3.5 py-2 bg-matcha-300 hover:bg-matcha-400 active:bg-matcha-500 border border-matcha-300 text-mocha-950 font-mono text-xs font-bold rounded-xl flex items-center gap-1 transition disabled:opacity-40 cursor-pointer shadow-sm"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>{adding ? 'ADDING...' : 'ADD'}</span>
        </button>
      </form>

      {addError && (
        <div className="mb-3 px-3 py-2 rounded-xl bg-blush-100 border border-blush-300 text-blush-700 font-mono text-[11px]">
          {addError}
        </div>
      )}

      {/* Watchlist Items */}
      {watchlist.length === 0 ? (
        <div className="text-center py-8 text-xs font-mono text-mocha-500 border border-dashed border-mocha-200 rounded-xl bg-mocha-50/50">
          Your watchlist is empty. Add stock symbols to track them in PostgreSQL.
        </div>
      ) : (
        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {watchlist.map((item) => {
            const isPos = (item.change_pct || 0) >= 0;
            return (
              <div
                key={item.id || item.ticker}
                className="flex items-center justify-between p-3 bg-white hover:bg-mocha-50/80 border border-mocha-200/80 hover:border-matcha-300 rounded-xl transition group shadow-sm"
              >
                <div
                  onClick={() => onSelectTicker(item.ticker)}
                  className="cursor-pointer flex-1 flex items-center justify-between pr-3"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-mocha-900 group-hover:text-matcha-700 transition">
                      ${item.ticker}
                    </span>
                    {item.notes && (
                      <span className="text-[11px] text-mocha-500 font-sans truncate max-w-[140px]">
                        · {item.notes}
                      </span>
                    )}
                  </div>

                  {item.current_price != null && (
                    <div className="text-right font-mono">
                      <div className="text-xs font-bold text-mocha-900 num">
                        ${item.current_price.toFixed(2)}
                      </div>
                      {item.change_pct != null && (
                        <div
                          className={`text-[10px] font-semibold flex items-center justify-end num ${
                            isPos ? 'text-matcha-700' : 'text-blush-600'
                          }`}
                        >
                          {isPos ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                          {isPos ? '+' : ''}{item.change_pct.toFixed(2)}%
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => onRemove(item.ticker)}
                  className="text-mocha-400 hover:text-blush-600 p-1.5 rounded-lg hover:bg-blush-100 transition cursor-pointer"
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
