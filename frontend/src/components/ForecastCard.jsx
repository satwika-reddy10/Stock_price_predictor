import React, { useState } from 'react';
import { Calendar, Play, AlertCircle, RefreshCw, Cpu, ShieldCheck } from 'lucide-react';

export default function ForecastCard({
  forecast1d,
  forecast7d,
  forecast30d,
  onTrain,
  training,
  trainStatus,
  trainError = false,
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
    <div className="glass-card p-6 sm:p-7 relative overflow-hidden">
      {/* Header with Title & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-mono text-xs text-mocha-900 font-bold uppercase tracking-wider">
              BI-DIRECTIONAL LSTM FORECAST
            </h3>
            <span className="px-2 py-0.5 text-[10px] font-mono font-semibold rounded-full bg-matcha-200 text-matcha-900 border border-matcha-300">
              Autoregressive
            </span>
          </div>
          <p className="text-xs text-mocha-500 mt-1">Multi-step prediction calendar for upcoming market trading sessions</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Horizon Selector */}
          <div className="flex gap-1 p-1 bg-mocha-50 border border-mocha-200 rounded-xl">
            <button
              onClick={() => setHorizon(1)}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-medium transition cursor-pointer ${
                horizon === 1
                  ? 'bg-matcha-300 text-mocha-950 font-bold shadow-sm'
                  : 'text-mocha-600 hover:text-mocha-900'
              }`}
            >
              1 DAY
            </button>
            <button
              onClick={() => setHorizon(7)}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-medium transition cursor-pointer ${
                horizon === 7
                  ? 'bg-matcha-300 text-mocha-950 font-bold shadow-sm'
                  : 'text-mocha-600 hover:text-mocha-900'
              }`}
            >
              7 DAYS
            </button>
            <button
              onClick={() => setHorizon(30)}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-medium transition cursor-pointer ${
                horizon === 30
                  ? 'bg-matcha-300 text-mocha-950 font-bold shadow-sm'
                  : 'text-mocha-600 hover:text-mocha-900'
              }`}
            >
              30 DAYS
            </button>
          </div>

          {/* Train Button */}
          <button
            onClick={onTrain}
            disabled={training}
            className="px-3.5 py-1.5 bg-mocha-900 hover:bg-mocha-800 active:bg-mocha-950 border border-mocha-800 text-white font-mono text-xs font-semibold rounded-xl flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer shadow-sm hover:scale-[1.02]"
          >
            {training ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-matcha-300" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current text-matcha-300" />
            )}
            <span>{training ? 'TRAINING...' : 'TRAIN MODEL'}</span>
          </button>
        </div>
      </div>

      {/* Train status feedback banner */}
      {trainStatus && (
        <div
          className={`mb-4 text-xs font-mono px-3.5 py-2.5 rounded-xl flex items-center gap-2 shadow-sm border ${
            trainError
              ? 'text-blush-800 bg-blush-100/90 border-blush-300'
              : 'text-mocha-800 bg-matcha-100/90 border-matcha-300'
          }`}
        >
          <AlertCircle className={`w-4 h-4 shrink-0 ${trainError ? 'text-blush-600' : 'text-matcha-700'}`} />
          <span>{trainStatus}</span>
        </div>
      )}

      {/* Forecast Data or Empty State */}
      {predictions.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-mocha-200 rounded-2xl bg-mocha-50/50">
          <Calendar className="w-8 h-8 text-matcha-500 mx-auto mb-2 opacity-80" />
          <p className="text-sm font-mono font-medium text-mocha-800">No trained model available yet</p>
          <p className="text-xs text-mocha-500 mt-1 max-w-sm mx-auto">
            Click "Train Model" to fit the Bidirectional LSTM on historical data and compute 1-day, 7-day, and 30-day forecast horizons.
          </p>
        </div>
      ) : (
        <div>
          <div className="max-h-72 overflow-y-auto rounded-xl border border-mocha-200 bg-white">
            <table className="w-full text-left font-mono text-xs">
              <thead className="sticky top-0 bg-mocha-50 text-mocha-600 border-b border-mocha-200">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">TRADING SESSION</th>
                  <th className="py-2.5 px-4 text-right font-semibold">PREDICTED PRICE</th>
                  <th className="py-2.5 px-4 text-right font-semibold">90% CONFIDENCE INTERVAL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mocha-100">
                {predictions.map((p, idx) => (
                  <tr key={idx} className="hover:bg-mocha-50/60 transition">
                    <td className="py-2.5 px-4 text-mocha-700 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-matcha-500"></span>
                      {p.date}
                    </td>
                    <td className="py-2.5 px-4 text-right font-bold text-matcha-800 text-sm num">
                      ${p.predicted_price?.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-4 text-right text-mocha-600 num">
                      ${p.confidence_lower?.toFixed(2)} – ${p.confidence_upper?.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3.5 text-[11px] font-mono text-mocha-500 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5 text-matcha-600" />
              Horizon: {horizon} Trading Days ({predictions.length} sessions computed)
            </span>
            <span className="flex items-center gap-1 text-mocha-400">
              <ShieldCheck className="w-3.5 h-3.5 text-blush-500" />
              Monte Carlo Dropout Uncertainty (50 passes)
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
