import React from 'react';
import { Target, CheckCircle2, Award } from 'lucide-react';

export default function MetricsCard({ metrics }) {
  if (!metrics) {
    return (
      <div className="glass-card p-6 h-full flex flex-col justify-center">
        <div className="flex items-center gap-2 mb-2">
          <Target className="w-4 h-4 text-mocha-400" />
          <h3 className="font-mono text-xs text-mocha-700 uppercase tracking-wider font-semibold">
            TEST SET METRICS
          </h3>
        </div>
        <p className="text-xs text-mocha-500">
          Train the Bi-LSTM model on historical sessions to compute held-out out-of-sample evaluation metrics.
        </p>
      </div>
    );
  }

  const { rmse, mae, mape, r2, directional_accuracy } = metrics;

  return (
    <div className="glass-card p-6 sm:p-7 h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-matcha-600" />
              <h3 className="font-mono text-xs text-mocha-900 font-bold uppercase tracking-wider">
                EVALUATION METRICS
              </h3>
            </div>
            <p className="text-xs text-mocha-500 mt-0.5">Out-of-sample temporal test evaluation</p>
          </div>
          <div className="p-2 rounded-xl bg-matcha-100 text-matcha-800 border border-matcha-300">
            <Target className="w-4 h-4" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 bg-mocha-50/80 border border-mocha-200/80 rounded-xl">
            <div className="text-[10px] font-mono text-mocha-500 uppercase tracking-wider font-medium">RMSE</div>
            <div className="font-mono text-lg font-bold text-mocha-900 mt-1 num">${rmse?.toFixed(2)}</div>
            <div className="text-[10px] text-mocha-400 mt-0.5 font-sans">Root Mean Sq</div>
          </div>

          <div className="p-3 bg-mocha-50/80 border border-mocha-200/80 rounded-xl">
            <div className="text-[10px] font-mono text-mocha-500 uppercase tracking-wider font-medium">MAE</div>
            <div className="font-mono text-lg font-bold text-mocha-900 mt-1 num">${mae?.toFixed(2)}</div>
            <div className="text-[10px] text-mocha-400 mt-0.5 font-sans">Mean Abs Error</div>
          </div>

          <div className="p-3 bg-mocha-50/80 border border-mocha-200/80 rounded-xl">
            <div className="text-[10px] font-mono text-mocha-500 uppercase tracking-wider font-medium">MAPE</div>
            <div className="font-mono text-lg font-bold text-mocha-900 mt-1 num">{mape?.toFixed(2)}%</div>
            <div className="text-[10px] text-mocha-400 mt-0.5 font-sans">Mean Abs % Error</div>
          </div>

          <div className="p-3 bg-mocha-50/80 border border-mocha-200/80 rounded-xl">
            <div className="text-[10px] font-mono text-mocha-500 uppercase tracking-wider font-medium">R² SCORE</div>
            <div className="font-mono text-lg font-bold text-matcha-700 mt-1 num">{(r2 * 100)?.toFixed(1)}%</div>
            <div className="text-[10px] text-mocha-400 mt-0.5 font-sans">Variance Fit</div>
          </div>
        </div>
      </div>

      <div className="mt-4 p-3 bg-matcha-100/80 border border-matcha-300 rounded-xl flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-matcha-700" />
          <span className="text-xs font-mono text-matcha-900 font-semibold">Directional Accuracy:</span>
        </div>
        <span className="font-mono text-base font-bold text-matcha-900 num">
          {directional_accuracy?.toFixed(1)}%
        </span>
      </div>
    </div>
  );
}
