import React from 'react';
import { TrendingUp, Cpu, Database } from 'lucide-react';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-[#070c14]/85 border-b border-sky-500/10 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <div className="font-mono text-sm font-bold tracking-widest text-sky-400 flex items-center gap-2">
              STOCK<span className="text-slate-500">/</span>PREDICTOR
              <span className="px-2 py-0.5 text-[10px] rounded-full bg-sky-500/15 text-sky-400 border border-sky-500/30">
                Bi-LSTM
              </span>
            </div>
            <p className="text-xs text-slate-400 font-sans hidden sm:block">
              Deep Learning-Based Stock Price Forecasting System
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0d1520] border border-sky-500/10">
            <Cpu className="w-3.5 h-3.5 text-sky-400" />
            <span>Bi-Directional LSTM Engine</span>
          </div>
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0d1520] border border-sky-500/10">
            <Database className="w-3.5 h-3.5 text-emerald-400" />
            <span>PostgreSQL Backed</span>
          </div>
        </div>
      </div>
    </header>
  );
}
