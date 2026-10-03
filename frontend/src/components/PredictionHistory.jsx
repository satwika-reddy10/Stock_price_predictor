import React from 'react';
import { History } from 'lucide-react';

export default function PredictionHistory({ historyLogs }) {
  if (!historyLogs || !historyLogs.length) {
    return (
      <div className="bg-[#0d1520] border border-sky-500/10 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center gap-2 mb-2">
          <History className="w-4 h-4 text-sky-400" />
          <h3 className="font-mono text-xs text-slate-400 uppercase tracking-widest">
            POSTGRESQL PREDICTION HISTORY
          </h3>
        </div>
        <p className="text-xs text-slate-500">No prediction history logs recorded in PostgreSQL yet.</p>
      </div>
    );
  }

  return (
    <div className="bg-[#0d1520] border border-sky-500/10 rounded-2xl p-6 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-sky-400" />
          <h3 className="font-mono text-xs text-slate-400 uppercase tracking-widest">
            POSTGRESQL PREDICTION LOGS ({historyLogs.length})
          </h3>
        </div>
        <span className="text-[11px] font-mono text-slate-500">Actual vs Predicted Price Evaluation</span>
      </div>

      <div className="max-h-60 overflow-y-auto rounded-xl border border-slate-800 bg-[#070c14]">
        <table className="w-full text-left font-mono text-xs">
          <thead className="sticky top-0 bg-[#0d1520] text-slate-400 border-b border-slate-800">
            <tr>
              <th className="py-2.5 px-3">TICKER</th>
              <th className="py-2.5 px-3">FORECAST DATE</th>
              <th className="py-2.5 px-3">HORIZON</th>
              <th className="py-2.5 px-3 text-right">PREDICTED</th>
              <th className="py-2.5 px-3 text-right">ACTUAL</th>
              <th className="py-2.5 px-3 text-right">ERROR %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {historyLogs.map((row) => (
              <tr key={row.id} className="hover:bg-slate-800/30 transition">
                <td className="py-2 px-3 font-bold text-sky-400">{row.ticker}</td>
                <td className="py-2 px-3 text-slate-300">{row.forecast_date}</td>
                <td className="py-2 px-3 text-slate-400">{row.horizon_days}d</td>
                <td className="py-2 px-3 text-right font-semibold text-slate-200">${row.predicted_price.toFixed(2)}</td>
                <td className="py-2 px-3 text-right text-slate-300">
                  {row.actual_price ? `$${row.actual_price.toFixed(2)}` : <span className="text-slate-600">Pending</span>}
                </td>
                <td className="py-2 px-3 text-right">
                  {row.error_pct !== null && row.error_pct !== undefined ? (
                    <span className={row.error_pct < 2 ? 'text-emerald-400' : 'text-amber-400'}>
                      {row.error_pct.toFixed(2)}%
                    </span>
                  ) : (
                    <span className="text-slate-600">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
