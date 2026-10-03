import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function PriceChart({ history }) {
  if (!history || !history.length) return null;

  const labels = history.map((h) => h.date);
  const closes = history.map((h) => h.close);

  const data = {
    labels,
    datasets: [
      {
        label: 'Historical Close ($)',
        data: closes,
        borderColor: '#38bdf8',
        borderWidth: 2,
        backgroundColor: (context) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 300);
          gradient.addColorStop(0, 'rgba(56, 189, 248, 0.25)');
          gradient.addColorStop(1, 'rgba(56, 189, 248, 0.0)');
          return gradient;
        },
        fill: true,
        tension: 0.3,
        pointRadius: 0,
        pointHoverRadius: 4,
        pointHoverBackgroundColor: '#38bdf8',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0d1520',
        borderColor: 'rgba(56, 189, 248, 0.2)',
        borderWidth: 1,
        titleColor: '#94a3b8',
        bodyColor: '#e2e8f0',
        titleFont: { family: 'Space Mono', size: 11 },
        bodyFont: { family: 'Space Mono', size: 12 },
        callbacks: {
          label: (context) => ` Close: $${context.parsed.y.toFixed(2)}`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(99, 179, 237, 0.05)' },
        ticks: { color: '#64748b', font: { family: 'Space Mono', size: 10 }, maxTicksLimit: 8 },
      },
      y: {
        position: 'right',
        grid: { color: 'rgba(99, 179, 237, 0.05)' },
        ticks: {
          color: '#64748b',
          font: { family: 'Space Mono', size: 10 },
          callback: (value) => `$${value.toFixed(0)}`,
        },
      },
    },
  };

  return (
    <div className="bg-[#0d1520] border border-sky-500/10 rounded-2xl p-6 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-mono text-xs text-slate-400 uppercase tracking-widest">
            HISTORICAL PRICE CHART · 90 TRADING DAYS
          </h3>
          <p className="text-xs text-slate-500 mt-1">OHLCV Historical Close prices from yfinance</p>
        </div>
      </div>
      <div className="h-64 sm:h-80 relative">
        <Line data={data} options={options} />
      </div>
    </div>
  );
}
