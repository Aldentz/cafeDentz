'use client';

import { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import DashboardLayout from '@/components/DashboardLayout';
import StatsCard from '@/components/StatsCard';
import DatePickerComponent from '@/components/DatePickerComponent';

const LineChart = dynamic(() => import('@/components/ChartWrapper').then(m => m.LineChart), { ssr: false });
const BarChart = dynamic(() => import('@/components/ChartWrapper').then(m => m.BarChart), { ssr: false });

function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
}

function DashboardContent() {
  const [stats, setStats] = useState(null);
  const [orderChartData, setOrderChartData] = useState([]);
  const [revenueChartData, setRevenueChartData] = useState([]);
  const [dateRange, setDateRange] = useState(() => {
    const end = new Date(); const start = new Date(); start.setDate(start.getDate() - 30);
    return [start, end];
  });

  useEffect(() => { fetch('/api/dashboard/stats').then(r => r.json()).then(d => setStats(d.data)).catch(() => {}); }, []);

  useEffect(() => {
    if (dateRange.length === 2) {
      const s = dateRange[0].toISOString().slice(0, 10), e = dateRange[1].toISOString().slice(0, 10);
      fetch(`/api/dashboard/orders?start=${s}&end=${e}`).then(r => r.json()).then(d => setOrderChartData(d.data || [])).catch(() => {});
      fetch(`/api/dashboard/revenue?start=${s}&end=${e}`).then(r => r.json()).then(d => setRevenueChartData(d.data || [])).catch(() => {});
    }
  }, [dateRange]);

  const orderData = useMemo(() => ({ labels: orderChartData.map(d => d.date.slice(5)), datasets: [{ label: 'Jumlah Order', data: orderChartData.map(d => d.count), backgroundColor: 'rgba(108, 99, 255, 0.8)', borderColor: '#6C63FF', borderWidth: 2, borderRadius: 8 }] }), [orderChartData]);
  const revenueData = useMemo(() => ({ labels: revenueChartData.map(d => d.date.slice(5)), datasets: [{ label: 'Pendapatan', data: revenueChartData.map(d => d.revenue), borderColor: '#4ECDC4', backgroundColor: 'rgba(78, 205, 196, 0.1)', fill: true, borderWidth: 3, pointBackgroundColor: '#4ECDC4' }] }), [revenueChartData]);

  return (
    <>
      <div className="mb-8 animate__animated animate__fadeIn">
        <h1 className="text-2xl lg:text-3xl font-bold text-text-primary">Dashboard</h1>
        <p className="text-text-secondary mt-1">Selamat datang! Berikut ringkasan hari ini.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard title="Order Hari Ini" value={stats?.today_orders ?? '-'} icon="📋" color="primary" delay={0} />
        <StatsCard title="Pendapatan" value={stats ? formatRupiah(stats.today_revenue) : '-'} icon="💰" color="success" delay={100} />
        <StatsCard title="Menu Aktif" value={stats?.total_menu ?? '-'} icon="🍽️" color="accent" delay={200} />
        <StatsCard title="Order Pending" value={stats?.pending_orders ?? '-'} icon="⏳" color="warning" delay={300} />
      </div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <label className="text-sm font-medium text-text-secondary">Periode:</label>
        <div className="w-64"><DatePickerComponent value={dateRange} onChange={setDateRange} mode="range" placeholder="Pilih rentang tanggal" /></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-border animate__animated animate__fadeInUp">
          <h3 className="text-lg font-semibold mb-4">📊 Grafik Order Harian</h3>
          <div className="h-72">{orderChartData.length > 0 ? <BarChart data={orderData} /> : <div className="h-full flex items-center justify-center text-text-muted">Belum ada data order</div>}</div>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-border animate__animated animate__fadeInUp" style={{ animationDelay: '100ms' }}>
          <h3 className="text-lg font-semibold mb-4">💰 Grafik Pendapatan</h3>
          <div className="h-72">{revenueChartData.length > 0 ? <LineChart data={revenueData} /> : <div className="h-full flex items-center justify-center text-text-muted">Belum ada data pendapatan</div>}</div>
        </div>
      </div>
      {stats?.top_item && stats.top_item !== '-' && (
        <div className="mt-6 bg-gradient-to-r from-primary/5 to-accent/5 rounded-2xl p-6 border border-primary/10">
          <p className="text-sm text-text-secondary">🏆 Menu Terlaris Hari Ini</p>
          <p className="text-xl font-bold mt-1">{stats.top_item}</p>
        </div>
      )}
    </>
  );
}

export default function DashboardPage() {
  return <DashboardLayout><DashboardContent /></DashboardLayout>;
}
