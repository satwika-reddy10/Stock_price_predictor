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
        borderColor: '#C26A54', // Blush accent (#F7D2C4 derived)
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
        backgroundColor: '#443025',
        borderColor: '#F7D2C4',
        borderWidth: 1,
        titleFont: { family: 'JetBrains Mono', size: 11 },
        bodyFont: { family: 'JetBrains Mono', size: 12 },
        cornerRadius: 8,
        callbacks: { label: (ctx) => ` RSI: ${ctx.parsed.y?.toFixed(2)}` },
      },
    },
    scales: {
      x: { grid: { color: 'rgba(68, 48, 37, 0.06)' }, ticks: { color: '#756254', font: { family: 'JetBrains Mono', size: 9 }, maxTicksLimit: 6 } },
      y: {
        min: 0,
        max: 100,
        position: 'right',
        grid: { color: 'rgba(68, 48, 37, 0.06)' },
        ticks: { color: '#756254', font: { family: 'JetBrains Mono', size: 9 } },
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
        borderColor: '#697632', // Deep matcha (#DEE7B0 family)
        borderWidth: 1.8,
        pointRadius: 0,
      },
      {
        type: 'line',
        label: 'Signal',
        data: indicators.map((item) => item.macd_signal),
        borderColor: '#443025', // Mocha (#443025)
        borderWidth: 1.5,
        pointRadius: 0,
      },
      {
        type: 'bar',
        label: 'Histogram',
        data: indicators.map((item) => item.macd_hist),
        backgroundColor: (ctx) => {
          const val = ctx.raw;
          return val >= 0 ? 'rgba(222, 231, 176, 0.85)' : 'rgba(247, 210, 196, 0.85)';
        },
      },
    ],
  };

  const macdOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, labels: { color: '#443025', font: { family: 'JetBrains Mono', size: 10 } } },
      tooltip: {
        backgroundColor: '#443025',
        borderColor: '#DEE7B0',
        borderWidth: 1,
        titleFont: { family: 'JetBrains Mono', size: 11 },
        bodyFont: { family: 'JetBrains Mono', size: 12 },
        cornerRadius: 8,
      },
    },
    scales: {
      x: { grid: { color: 'rgba(68, 48, 37, 0.06)' }, ticks: { color: '#756254', font: { family: 'JetBrains Mono', size: 9 }, maxTicksLimit: 6 } },
      y: { position: 'right', grid: { color: 'rgba(68, 48, 37, 0.06)' }, ticks: { color: '#756254', font: { family: 'JetBrains Mono', size: 9 } } },
    },
  };

  // 3. Bollinger Bands Data
  const bbData = {
    labels,
    datasets: [
      {
        label: 'BB Upper',
        data: indicators.map((item) => item.bb_upper),
        borderColor: '#D9907A', // Soft blush (#F7D2C4)
        borderWidth: 1.2,
        borderDash: [4, 4],
        pointRadius: 0,
      },
      {
        label: 'BB Middle (SMA 20)',
        data: indicators.map((item) => item.bb_middle),
        borderColor: '#697632', // Deep matcha (#DEE7B0)
        borderWidth: 1.8,
        pointRadius: 0,
      },
      {
        label: 'BB Lower',
        data: indicators.map((item) => item.bb_lower),
        borderColor: '#D9907A', // Soft blush (#F7D2C4)
        borderWidth: 1.2,
        borderDash: [4, 4],
        pointRadius: 0,
      },
    ],
  };

  const bbOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, labels: { color: '#443025', font: { family: 'JetBrains Mono', size: 10 } } },
      tooltip: {
        backgroundColor: '#443025',
        borderColor: '#DEE7B0',
        borderWidth: 1,
        titleFont: { family: 'JetBrains Mono', size: 11 },
        bodyFont: { family: 'JetBrains Mono', size: 12 },
        cornerRadius: 8,
      },
    },
    scales: {
      x: { grid: { color: 'rgba(68, 48, 37, 0.06)' }, ticks: { color: '#756254', font: { family: 'JetBrains Mono', size: 9 }, maxTicksLimit: 6 } },
      y: { position: 'right', grid: { color: 'rgba(68, 48, 37, 0.06)' }, ticks: { color: '#756254', font: { family: 'JetBrains Mono', size: 9 } } },
    },
  };

  return (
    <div className="glass-card p-6 relative">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="font-mono text-xs text-mocha-600 font-bold uppercase tracking-wider">
            TECHNICAL INDICATORS
          </h3>
          <p className="text-xs text-mocha-500 mt-0.5">RSI, MACD, and Bollinger Bands with zero future data leakage</p>
        </div>

        <div className="flex gap-1.5 p-1 bg-mocha-50 border border-mocha-200 rounded-xl self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('rsi')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'rsi'
                ? 'bg-blush-200 text-blush-700 border border-blush-300 font-semibold shadow-sm'
                : 'text-mocha-600 hover:text-mocha-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>RSI</span>
          </button>

          <button
            onClick={() => setActiveTab('macd')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'macd'
                ? 'bg-matcha-200 text-matcha-900 border border-matcha-300 font-semibold shadow-sm'
                : 'text-mocha-600 hover:text-mocha-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>MACD</span>
          </button>

          <button
            onClick={() => setActiveTab('bb')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'bb'
                ? 'bg-mocha-200 text-mocha-900 border border-mocha-300 font-semibold shadow-sm'
                : 'text-mocha-600 hover:text-mocha-900'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>BOLLINGER</span>
          </button>
        </div>
      </div>

      <div className="h-64 sm:h-80 relative">
        {activeTab === 'rsi' && <Line data={rsiData} options={rsiOptions} />}
        {activeTab === 'macd' && <Line data={macdData} options={macdOptions} />}
        {activeTab === 'bb' && <Line data={bbData} options={bbOptions} />}
      </div>
    </div>
  );
}
