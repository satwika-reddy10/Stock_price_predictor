import React, { useState } from 'react';
import { Calendar, Play, AlertCircle, RefreshCw } from 'lucide-react';

export default function ForecastCard({
  forecast1d,
  forecast7d,
  forecast30d,
  onTrain,
  training,
  trainStatus,
}) {
  const [horizon, setHorizon] = useState(7);

  const getActiveForecast = () => {
    if (horizon === 1) return forecast1d;
    if (horizon === 7) return forecast7d;
    if (horizon === 30) return forecast30d;
    return forecast7d;
  };

  const currentForecast = getActiveForecast();
  const predictions = currentForecast?.predictions || [];

  return (
    <div className="bg-[#0d1520] border border-sky-500/10 rounded-2xl p-6 shadow-xl relative overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-mono text-xs text-sky-400 uppercase tracking-widest">
              BI-DIRECTIONAL LSTM FORECAST
            </h3>
            <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-sky-500/15 text-sky-400 border border-sky-500/30">
              Autoregressive
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Multi-step price prediction for upcoming market trading days</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex gap-1 p-1 bg-[#070c14] border border-sky-500/15 rounded-xl">
            <button
              onClick={() => setHorizon(1)}
              className={`px-3 py-1 rounded-lg text-xs font-mono transition cursor-pointer ${
                horizon === 1 ? 'bg-sky-500 text-[#070c14] font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              1 DAY
            </button>
            <button
              onClick={() => setHorizon(7)}
              className={`px-3 py-1 rounded-lg text-xs font-mono transition cursor-pointer ${
                horizon === 7 ? 'bg-sky-500 text-[#070c14] font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              7 DAYS
            </button>
            <button
              onClick={() => setHorizon(30)}
              className={`px-3 py-1 rounded-lg text-xs font-mono transition cursor-pointer ${
                horizon === 30 ? 'bg-sky-500 text-[#070c14] font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              30 DAYS
            </button>
          </div>

          <button
            onClick={onTrain}
            disabled={training}
            className="px-3.5 py-1.5 bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-400 font-mono text-xs font-bold rounded-xl flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer"
          >
            {training ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span>{training ? 'TRAINING...' : 'TRAIN MODEL'}</span>
          </button>
        </div>
      </div>

      {trainStatus && (
        <div className="mb-4 text-xs font-mono text-amber-400/90 bg-amber-500/10 border border-amber-500/20 px-3 py-2 rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{trainStatus}</span>
        </div>
      )}

      {predictions.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-slate-800 rounded-xl bg-[#070c14]/50">
          <Calendar className="w-8 h-8 text-sky-400/40 mx-auto mb-2" />
          <p className="text-sm font-mono text-slate-300">No trained model available yet</p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Click "Train Model" to fit the Bidirectional LSTM on historical data and generate 1-day, 7-day, and 30-day forecast horizons.
          </p>
        </div>
      ) : (
        <div>
          <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-800 bg-[#070c14]">
            <table className="w-full text-left font-mono text-xs">
              <thead className="sticky top-0 bg-[#0d1520] text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-4">TRADING DATE</th>
                  <th className="py-2.5 px-4 text-right">PREDICTED PRICE</th>
                  <th className="py-2.5 px-4 text-right">CONFIDENCE BAND (90% CI)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {predictions.map((p, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/30 transition">
                    <td className="py-2 px-4 text-slate-300">{p.date}</td>
                    <td className="py-2 px-4 text-right font-bold text-sky-400">${p.predicted_price?.toFixed(2)}</td>
                    <td className="py-2 px-4 text-right text-slate-400">
                      ${p.confidence_lower?.toFixed(2)} – ${p.confidence_upper?.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 text-[11px] font-mono text-slate-500 flex items-center justify-between">
            <span>Forecast Horizon: {horizon} Trading Days ({predictions.length} sessions)</span>
            <span className="text-slate-600">Monte Carlo Dropout Uncertainty Estimation (50 passes)</span>
          </div>
        </div>
      )}
    </div>
  );
}
