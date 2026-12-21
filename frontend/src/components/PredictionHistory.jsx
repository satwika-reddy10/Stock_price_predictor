import React from 'react';
import { History, CheckCircle2 } from 'lucide-react';

export default function PredictionHistory({ historyLogs }) {
  if (!historyLogs || !historyLogs.length) {
    return (
      <div className="glass-card p-6 relative">
        <div className="flex items-center gap-2 mb-2">
          <div className="p-1.5 rounded-lg bg-mocha-100 text-mocha-700 border border-mocha-200">
            <History className="w-3.5 h-3.5" />
          </div>
          <div>
            <h3 className="font-mono text-xs text-mocha-900 font-bold uppercase tracking-wider">
              POSTGRESQL PREDICTION LEDGER
            </h3>
            <p className="text-[11px] text-mocha-500">Historical forecast verification</p>
          </div>
        </div>
        <p className="text-xs text-mocha-500 mt-4 py-6 text-center border border-dashed border-mocha-200 rounded-xl bg-mocha-50/50">
          No prediction history logs recorded in PostgreSQL yet. Forecasts will be permanently logged here upon generation.
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card p-6 relative">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-matcha-200 text-matcha-900 border border-matcha-300">
            <History className="w-3.5 h-3.5" />
          </div>
          <div>
            <h3 className="font-mono text-xs text-mocha-900 font-bold uppercase tracking-wider">
              POSTGRESQL PREDICTION LOGS ({historyLogs.length})
            </h3>
            <p className="text-[11px] text-mocha-500">Actual vs Predicted Price Audit</p>
          </div>
        </div>
      </div>

      <div className="max-h-60 overflow-y-auto rounded-xl border border-mocha-200 bg-white">
        <table className="w-full text-left font-mono text-xs">
          <thead className="sticky top-0 bg-mocha-50 text-mocha-600 border-b border-mocha-200">
            <tr>
              <th className="py-2.5 px-3 font-semibold">TICKER</th>
              <th className="py-2.5 px-3 font-semibold">TARGET DATE</th>
              <th className="py-2.5 px-3 font-semibold">HORIZON</th>
              <th className="py-2.5 px-3 text-right font-semibold">PREDICTED</th>
              <th className="py-2.5 px-3 text-right font-semibold">ACTUAL</th>
              <th className="py-2.5 px-3 text-right font-semibold">ERROR %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-mocha-100">
            {historyLogs.map((row) => (
              <tr key={row.id} className="hover:bg-mocha-50/60 transition">
                <td className="py-2.5 px-3 font-bold text-matcha-800">${row.ticker}</td>
                <td className="py-2.5 px-3 text-mocha-700">{row.forecast_date}</td>
                <td className="py-2.5 px-3 text-mocha-500">{row.horizon_days}d</td>
                <td className="py-2.5 px-3 text-right font-semibold text-mocha-900 num">
                  {row.predicted_price != null ? `$${row.predicted_price.toFixed(2)}` : '—'}
                </td>
                <td className="py-2.5 px-3 text-right text-mocha-700 num">
                  {row.actual_price != null ? `$${row.actual_price.toFixed(2)}` : <span className="text-mocha-400 italic">Pending</span>}
                </td>
                <td className="py-2.5 px-3 text-right num">
                  {row.error_pct !== null && row.error_pct !== undefined ? (
                    <span
                      className={`inline-block px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                        row.error_pct < 2
                          ? 'bg-matcha-100 text-matcha-800 border border-matcha-300'
                          : 'bg-blush-100 text-blush-700 border border-blush-200'
                      }`}
                    >
                      {row.error_pct.toFixed(2)}%
                    </span>
                  ) : (
                    <span className="text-mocha-400">—</span>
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
