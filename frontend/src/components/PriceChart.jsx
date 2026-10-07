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
import { TrendingUp } from 'lucide-react';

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
        borderColor: '#443025', // Deep mocha for crisp line contrast (#443025)
        borderWidth: 2.2,
        backgroundColor: (context) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 320);
          gradient.addColorStop(0, 'rgba(222, 231, 176, 0.65)'); // Matcha (#DEE7B0)
          gradient.addColorStop(0.7, 'rgba(222, 231, 176, 0.15)');
          gradient.addColorStop(1, 'rgba(248, 246, 244, 0.0)');
          return gradient;
        },
        fill: true,
        tension: 0.25,
        pointRadius: 0,
        pointHoverRadius: 5,
        pointHoverBackgroundColor: '#DEE7B0',
        pointHoverBorderColor: '#443025',
        pointHoverBorderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#443025', // Deep mocha (#443025)
        borderColor: '#DEE7B0', // Matcha accent (#DEE7B0)
        borderWidth: 1,
        titleColor: '#C3B3A7',
        bodyColor: '#F8F6F4',
        titleFont: { family: 'JetBrains Mono', size: 11 },
        bodyFont: { family: 'JetBrains Mono', size: 13, weight: 'bold' },
        padding: 10,
        cornerRadius: 10,
        displayColors: false,
        callbacks: {
          label: (context) => ` Close: $${context.parsed.y.toFixed(2)}`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(88, 70, 58, 0.06)' },
        ticks: { color: '#8f7765', font: { family: 'JetBrains Mono', size: 10 }, maxTicksLimit: 7 },
      },
      y: {
        position: 'right',
        grid: { color: 'rgba(88, 70, 58, 0.06)' },
        ticks: {
          color: '#8f7765',
          font: { family: 'JetBrains Mono', size: 10 },
          callback: (value) => `$${value.toFixed(0)}`,
        },
      },
    },
  };

  return (
    <div className="glass-card p-6 relative">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-matcha-600" />
            <h3 className="font-mono text-xs text-mocha-600 font-bold uppercase tracking-wider">
              HISTORICAL PRICE · 90 TRADING SESSIONS
            </h3>
          </div>
          <p className="text-xs text-mocha-500 mt-1">OHLCV Historical Close from Yahoo Finance</p>
        </div>
        <div className="px-2.5 py-1 rounded-full bg-matcha-100 text-matcha-800 border border-matcha-300 font-mono text-[11px] font-medium">
          Daily Close
        </div>
      </div>
      <div className="h-64 sm:h-80 relative">
        <Line data={data} options={options} />
      </div>
    </div>
  );
}
