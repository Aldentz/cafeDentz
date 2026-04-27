'use client';

import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const defaultOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#1E293B',
      titleFont: { size: 12 },
      bodyFont: { size: 12 },
      padding: 12,
      cornerRadius: 8,
    },
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { font: { size: 11 }, color: '#94A3B8' },
    },
    y: {
      grid: { color: '#F1F5F9' },
      ticks: { font: { size: 11 }, color: '#94A3B8' },
      beginAtZero: true,
    },
  },
};

export function BarChart({ data, options = {} }) {
  return <Bar data={data} options={{ ...defaultOptions, ...options }} />;
}

export function LineChart({ data, options = {} }) {
  return <Line data={data} options={{ ...defaultOptions, ...options }} />;
}
