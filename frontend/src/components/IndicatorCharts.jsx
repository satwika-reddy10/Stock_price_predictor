import React, { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { Activity, Layers, Compass } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function IndicatorCharts({ indicators }) {
  const [activeTab, setActiveTab] = useState('rsi');

  if (!indicators || !indicators.length) return null;

  const labels = indicators.map((item) => item.date);

  // 1. RSI Data
  const rsiData = {
    labels,
    datasets: [
      {
        label: 'RSI (14)',
        data: indicators.map((item) => item.rsi),
        borderColor: '#a855f7',
        borderWidth: 2,
        tension: 0.2,
        pointRadius: 0,
      },
    ],
  };

  const rsiOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0d1520',
        borderColor: 'rgba(168, 85, 247, 0.3)',
        borderWidth: 1,
        titleFont: { family: 'Space Mono', size: 11 },
        bodyFont: { family: 'Space Mono', size: 12 },
        callbacks: { label: (ctx) => ` RSI: ${ctx.parsed.y?.toFixed(2)}` },
      },
    },
    scales: {
      x: { grid: { color: 'rgba(99, 179, 237, 0.05)' }, ticks: { color: '#64748b', font: { family: 'Space Mono', size: 9 }, maxTicksLimit: 6 } },
      y: {
        min: 0,
        max: 100,
        position: 'right',
        grid: { color: 'rgba(99, 179, 237, 0.05)' },
        ticks: { color: '#64748b', font: { family: 'Space Mono', size: 9 } },
      },
    },
  };

  // 2. MACD Data
  const macdData = {
    labels,
    datasets: [
      {
        type: 'line',
        label: 'MACD',
        data: indicators.map((item) => item.macd),
        borderColor: '#38bdf8',
        borderWidth: 1.5,
        pointRadius: 0,
      },
      {
        type: 'line',
        label: 'Signal',
        data: indicators.map((item) => item.macd_signal),
        borderColor: '#fbbf24',
        borderWidth: 1.5,
        pointRadius: 0,
      },
      {
        type: 'bar',
        label: 'Histogram',
        data: indicators.map((item) => item.macd_hist),
        backgroundColor: (ctx) => {
          const val = ctx.raw;
          return val >= 0 ? 'rgba(52, 211, 153, 0.5)' : 'rgba(248, 113, 113, 0.5)';
        },
      },
    ],
  };

  const macdOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, labels: { color: '#94a3b8', font: { family: 'Space Mono', size: 10 } } },
      tooltip: {
        backgroundColor: '#0d1520',
        borderColor: 'rgba(56, 189, 248, 0.2)',
        borderWidth: 1,
        titleFont: { family: 'Space Mono', size: 11 },
        bodyFont: { family: 'Space Mono', size: 12 },
      },
    },
    scales: {
      x: { grid: { color: 'rgba(99, 179, 237, 0.05)' }, ticks: { color: '#64748b', font: { family: 'Space Mono', size: 9 }, maxTicksLimit: 6 } },
      y: { position: 'right', grid: { color: 'rgba(99, 179, 237, 0.05)' }, ticks: { color: '#64748b', font: { family: 'Space Mono', size: 9 } } },
    },
  };

  // 3. Bollinger Bands Data
  const bbData = {
    labels,
    datasets: [
      {
        label: 'BB Upper',
        data: indicators.map((item) => item.bb_upper),
        borderColor: 'rgba(251, 191, 36, 0.6)',
        borderWidth: 1,
        borderDash: [4, 4],
        pointRadius: 0,
      },
      {
        label: 'BB Middle (SMA 20)',
        data: indicators.map((item) => item.bb_middle),
        borderColor: '#38bdf8',
        borderWidth: 1.5,
        pointRadius: 0,
      },
      {
        label: 'BB Lower',
        data: indicators.map((item) => item.bb_lower),
        borderColor: 'rgba(251, 191, 36, 0.6)',
        borderWidth: 1,
        borderDash: [4, 4],
        pointRadius: 0,
      },
    ],
  };

  const bbOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, labels: { color: '#94a3b8', font: { family: 'Space Mono', size: 10 } } },
      tooltip: {
        backgroundColor: '#0d1520',
        borderColor: 'rgba(56, 189, 248, 0.2)',
        borderWidth: 1,
        titleFont: { family: 'Space Mono', size: 11 },
        bodyFont: { family: 'Space Mono', size: 12 },
      },
    },
    scales: {
      x: { grid: { color: 'rgba(99, 179, 237, 0.05)' }, ticks: { color: '#64748b', font: { family: 'Space Mono', size: 9 }, maxTicksLimit: 6 } },
      y: { position: 'right', grid: { color: 'rgba(99, 179, 237, 0.05)' }, ticks: { color: '#64748b', font: { family: 'Space Mono', size: 9 } } },
    },
  };

  return (
    <div className="bg-[#0d1520] border border-sky-500/10 rounded-2xl p-6 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="font-mono text-xs text-slate-400 uppercase tracking-widest">
            TECHNICAL INDICATORS
          </h3>
          <p className="text-xs text-slate-500 mt-1">RSI, MACD, and Bollinger Bands calculated without future data leakage</p>
        </div>

        <div className="flex gap-1.5 p-1 bg-[#070c14] border border-sky-500/15 rounded-xl self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('rsi')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'rsi' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>RSI</span>
          </button>

          <button
            onClick={() => setActiveTab('macd')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'macd' ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>MACD</span>
          </button>

          <button
            onClick={() => setActiveTab('bb')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'bb' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>BOLLINGER BANDS</span>
          </button>
        </div>
      </div>

      <div className="h-56 relative">
        {activeTab === 'rsi' && <Line data={rsiData} options={rsiOptions} />}
        {activeTab === 'macd' && <Line data={macdData} options={macdOptions} />}
        {activeTab === 'bb' && <Line data={bbData} options={bbOptions} />}
      </div>
    </div>
  );
}
