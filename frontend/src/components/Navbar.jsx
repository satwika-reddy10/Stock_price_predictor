import React from 'react';
import { TrendingUp, Cpu, Database, ArrowLeft, Search } from 'lucide-react';
import { useRouter } from '../router';

export default function Navbar({ showBack = false, title = null }) {
  const { navigate, path } = useRouter();

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-white/75 border-b border-mocha-200/80 px-4 sm:px-6 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          {showBack && (
            <button
              onClick={() => navigate('/')}
              className="p-2 rounded-xl bg-mocha-100/70 hover:bg-matcha-200/60 border border-mocha-200 text-mocha-700 hover:text-mocha-900 transition flex items-center gap-1.5 text-xs font-medium cursor-pointer"
              title="Return to Home"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Home</span>
            </button>
          )}

          <div
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-matcha-300 text-mocha-950 flex items-center justify-center font-bold shadow-soft group-hover:scale-105 transition-transform">
              <TrendingUp className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2 font-mono text-sm font-bold tracking-tight text-mocha-900">
                <span>STOCK</span>
                <span className="text-mocha-300">/</span>
                <span className="text-mocha-700">PREDICTOR</span>
                <span className="px-2 py-0.5 text-[10px] font-sans font-semibold rounded-full bg-blush-200/80 text-blush-700 border border-blush-300">
                  Bi-LSTM
                </span>
              </div>
              <p className="text-[11px] text-mocha-500 font-sans hidden md:block">
                Deep Learning Stock Forecasting Terminal
              </p>
            </div>
          </div>
        </div>

        {/* Center Title or Indicator when provided */}
        {title && (
          <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full bg-mocha-50 border border-mocha-200 text-xs font-mono text-mocha-700">
            {title}
          </div>
        )}

        {/* System Badges */}
        <div className="flex items-center gap-2.5 text-xs font-mono">
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/90 border border-mocha-200 text-mocha-700 shadow-sm">
            <Cpu className="w-3.5 h-3.5 text-matcha-600" />
            <span className="text-[11px] font-sans font-medium">Bi-LSTM Engine</span>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/90 border border-mocha-200 text-mocha-700 shadow-sm">
            <Database className="w-3.5 h-3.5 text-blush-500" />
            <span className="text-[11px] font-sans font-medium">PostgreSQL</span>
          </div>
        </div>
      </div>
    </header>
  );
}
