import React from 'react';
import { Target, CheckCircle2 } from 'lucide-react';

export default function MetricsCard({ metrics }) {
  if (!metrics) {
    return (
      <div className="bg-[#0d1520] border border-sky-500/10 rounded-2xl p-6 shadow-xl">
        <h3 className="font-mono text-xs text-slate-400 uppercase tracking-widest mb-2">
          MODEL EVALUATION METRICS
        </h3>
        <p className="text-xs text-slate-500">Train the Bi-LSTM model to evaluate held-out test set performance metrics.</p>
      </div>
    );
  }

  const { rmse, mae, mape, r2, directional_accuracy } = metrics;

  return (
    <div className="bg-[#0d1520] border border-sky-500/10 rounded-2xl p-6 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-mono text-xs text-slate-400 uppercase tracking-widest">
            MODEL EVALUATION METRICS (HELD-OUT TEST SET)
          </h3>
          <p className="text-xs text-slate-500 mt-1">Dynamically evaluated on temporal out-of-sample data</p>
        </div>
        <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <Target className="w-4 h-4" />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 bg-[#070c14] border border-slate-800 rounded-xl">
          <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">RMSE</div>
          <div className="font-mono text-lg font-bold text-sky-400 mt-1">${rmse?.toFixed(2)}</div>
          <div className="text-[10px] text-slate-600 mt-0.5">Root Mean Sq Error</div>
        </div>

        <div className="p-3 bg-[#070c14] border border-slate-800 rounded-xl">
          <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">MAE</div>
          <div className="font-mono text-lg font-bold text-slate-100 mt-1">${mae?.toFixed(2)}</div>
          <div className="text-[10px] text-slate-600 mt-0.5">Mean Abs Error</div>
        </div>

        <div className="p-3 bg-[#070c14] border border-slate-800 rounded-xl">
          <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">MAPE</div>
          <div className="font-mono text-lg font-bold text-slate-100 mt-1">{mape?.toFixed(2)}%</div>
          <div className="text-[10px] text-slate-600 mt-0.5">Mean Abs % Error</div>
        </div>

        <div className="p-3 bg-[#070c14] border border-slate-800 rounded-xl">
          <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">R² SCORE</div>
          <div className="font-mono text-lg font-bold text-emerald-400 mt-1">{(r2 * 100)?.toFixed(1)}%</div>
          <div className="text-[10px] text-slate-600 mt-0.5">Variance Explained</div>
        </div>
      </div>

      <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-mono text-emerald-300 font-semibold">Directional Accuracy:</span>
        </div>
        <span className="font-mono text-base font-bold text-emerald-400">{directional_accuracy?.toFixed(1)}%</span>
      </div>
    </div>
  );
}
