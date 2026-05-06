'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { HiOutlineFire, HiOutlineClock, HiOutlineCheckCircle } from 'react-icons/hi';

function formatRupiah(n) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);
}

function formatTime(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

function getElapsedMinutes(dateStr) {
  const now = new Date();
  const created = new Date(dateStr);
  return Math.floor((now - created) / 60000);
}

function KitchenContent() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('confirmed');
  const [updating, setUpdating] = useState(null);
  const [notification, setNotification] = useState(null);
  const pollRef = useRef(null);
  const prevConfirmedCountRef = useRef(0);

  const fetchOrders = useCallback(() => {
    fetch('/api/orders?limit=50')
      .then(r => r.json())
      .then(d => {
        const allOrders = d.data || [];
        // Only show confirmed and preparing orders for kitchen
        const kitchenOrders = allOrders.filter(o => ['confirmed', 'preparing'].includes(o.status));
        const newConfirmedCount = kitchenOrders.filter(o => o.status === 'confirmed').length;
        
        // Detect new confirmed orders
        if (prevConfirmedCountRef.current > 0 && newConfirmedCount > prevConfirmedCountRef.current) {
          const diff = newConfirmedCount - prevConfirmedCountRef.current;
          setNotification({ message: `${diff} pesanan baru masuk!`, type: 'new_order' });
          setTimeout(() => setNotification(null), 5000);
        }
        prevConfirmedCountRef.current = newConfirmedCount;
        
        setOrders(kitchenOrders);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchOrders();
    // Auto-refresh every 10 seconds
    pollRef.current = setInterval(fetchOrders, 10000);
    return () => clearInterval(pollRef.current);
  }, [fetchOrders]);

  const updateStatus = async (orderId, newStatus) => {
    setUpdating(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        fetchOrders();
      } else {
        const data = await res.json();
        alert(data.error || 'Gagal mengupdate status');
      }
    } catch {
      alert('Terjadi kesalahan');
    }
    setUpdating(null);
  };

  const confirmedOrders = orders.filter(o => o.status === 'confirmed');
  const preparingOrders = orders.filter(o => o.status === 'preparing');

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-3xl animate-pulse mb-4">🍳</div>
          <p className="text-text-secondary text-sm">Memuat pesanan...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* New Order Notification Toast */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 bg-white border-2 border-blue-300 rounded-2xl p-5 shadow-2xl max-w-sm animate__animated animate__slideInRight">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-xl shrink-0 animate__animated animate__pulse animate__infinite">🔔</div>
            <div>
              <h4 className="font-bold text-text-primary">Pesanan Baru!</h4>
              <p className="text-sm text-text-secondary mt-0.5">{notification.message}</p>
            </div>
            <button onClick={() => setNotification(null)} className="text-text-muted hover:text-text-primary text-lg">×</button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 animate__animated animate__fadeIn">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-text-primary flex items-center gap-2">
            <HiOutlineFire className="text-orange-500" /> Dapur
          </h1>
          <p className="text-text-secondary text-sm mt-1">Kitchen Display System — Kelola pesanan masuk</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2.5 bg-white border border-border rounded-xl">
            <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse" />
            <span className="text-sm text-text-secondary">Auto-refresh 10 detik</span>
          </div>
          <button onClick={fetchOrders} className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl text-sm font-medium shadow-lg shadow-orange-300/30 hover:shadow-xl transition-all">
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-4 border border-blue-200">
          <p className="text-sm text-blue-600 font-medium">Pesanan Masuk</p>
          <p className="text-3xl font-bold text-blue-700 mt-1">{confirmedOrders.length}</p>
        </div>
        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-4 border border-orange-200">
          <p className="text-sm text-orange-600 font-medium">Sedang Diproses</p>
          <p className="text-3xl font-bold text-orange-700 mt-1">{preparingOrders.length}</p>
        </div>
        <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl p-4 border border-emerald-200">
          <p className="text-sm text-emerald-600 font-medium">Total Aktif</p>
          <p className="text-3xl font-bold text-emerald-700 mt-1">{orders.length}</p>
        </div>
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-4 border border-purple-200">
          <p className="text-sm text-purple-600 font-medium">Waktu Sekarang</p>
          <p className="text-3xl font-bold text-purple-700 mt-1">{new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button onClick={() => setActiveTab('confirmed')} className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'confirmed' ? 'bg-blue-500 text-white shadow-lg shadow-blue-300/30' : 'bg-white border border-border text-text-secondary hover:bg-surface'}`}>
          <HiOutlineClock className="inline mr-1.5" size={16} />
          Pesanan Masuk ({confirmedOrders.length})
        </button>
        <button onClick={() => setActiveTab('preparing')} className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'preparing' ? 'bg-orange-500 text-white shadow-lg shadow-orange-300/30' : 'bg-white border border-border text-text-secondary hover:bg-surface'}`}>
          <HiOutlineFire className="inline mr-1.5" size={16} />
          Sedang Diproses ({preparingOrders.length})
        </button>
        <button onClick={() => setActiveTab('all')} className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'all' ? 'bg-gray-700 text-white shadow-lg' : 'bg-white border border-border text-text-secondary hover:bg-surface'}`}>
          Semua ({orders.length})
        </button>
      </div>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {(activeTab === 'all' ? orders : activeTab === 'confirmed' ? confirmedOrders : preparingOrders).map((order, i) => {
          const elapsed = getElapsedMinutes(order.created_at);
          const isUrgent = elapsed > 15;
          const isProcessing = order.status === 'preparing';

          return (
            <div key={order.id}
              className={`rounded-2xl border-2 overflow-hidden transition-all hover:shadow-lg animate__animated animate__fadeInUp ${
                isProcessing
                  ? 'border-orange-300 bg-gradient-to-br from-orange-50 to-amber-50'
                  : isUrgent
                    ? 'border-red-300 bg-gradient-to-br from-red-50 to-rose-50'
                    : 'border-blue-200 bg-gradient-to-br from-blue-50 to-sky-50'
              }`}
              style={{ animationDelay: `${i * 50}ms` }}
            >
              {/* Card Header */}
              <div className={`px-5 py-3 flex items-center justify-between ${
                isProcessing ? 'bg-orange-100' : isUrgent ? 'bg-red-100' : 'bg-blue-100'
              }`}>
                <div className="flex items-center gap-2">
                  <span className="text-lg">{isProcessing ? '🔥' : '📋'}</span>
                  <div>
                    <p className="font-bold text-sm">{order.order_number}</p>
                    <p className="text-xs opacity-70">{order.customer_name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs opacity-70">{formatTime(order.created_at)}</p>
                  <p className={`text-xs font-bold ${isUrgent ? 'text-red-600' : 'text-text-secondary'}`}>
                    {elapsed} menit lalu
                  </p>
                </div>
              </div>

              {/* Card Body - Order Info */}
              <div className="px-5 py-3">
                <div className="flex items-center gap-2 mb-3">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    isProcessing ? 'bg-orange-200 text-orange-800' : 'bg-blue-200 text-blue-800'
                  }`}>
                    {isProcessing ? '🍳 Sedang Diproses' : '📥 Pesanan Masuk'}
                  </span>
                  <span className="text-xs text-text-muted">
                    {order.order_type === 'dine_in' ? `🍽️ Meja ${order.table_number || '-'}` : '🛍️ Take Away'}
                  </span>
                </div>

                {/* Items */}
                <div className="space-y-1.5 mb-3">
                  {order.items && order.items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                          {item.quantity}x
                        </span>
                        <span className="font-medium">{item.menu_item_name}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {order.notes && (
                  <div className="bg-white/80 rounded-lg px-3 py-2 mb-3 border border-gray-200/50">
                    <p className="text-xs text-text-muted">📝 Catatan:</p>
                    <p className="text-sm text-text-secondary">{order.notes}</p>
                  </div>
                )}
              </div>

              {/* Card Footer - Action */}
              <div className="px-5 py-3 border-t border-gray-200/50">
                {order.status === 'confirmed' && (
                  <button
                    onClick={() => updateStatus(order.id, 'preparing')}
                    disabled={updating === order.id}
                    className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-xl shadow-lg shadow-orange-300/30 hover:shadow-xl transition-all disabled:opacity-50 text-sm"
                  >
                    {updating === order.id ? '⏳ Memproses...' : '🍳 Mulai Proses'}
                  </button>
                )}
                {order.status === 'preparing' && (
                  <button
                    onClick={() => updateStatus(order.id, 'ready')}
                    disabled={updating === order.id}
                    className="w-full py-3 bg-gradient-to-r from-emerald-500 to-green-500 text-white font-semibold rounded-xl shadow-lg shadow-green-300/30 hover:shadow-xl transition-all disabled:opacity-50 text-sm"
                  >
                    {updating === order.id ? '⏳ Memproses...' : '✅ Pesanan Siap'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {((activeTab === 'confirmed' && confirmedOrders.length === 0) ||
        (activeTab === 'preparing' && preparingOrders.length === 0) ||
        (activeTab === 'all' && orders.length === 0)) && (
        <div className="text-center py-20">
          <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center text-4xl mb-4">
            <HiOutlineCheckCircle className="text-green-500" size={40} />
          </div>
          <h3 className="text-lg font-bold text-text-primary mb-1">Semua Beres! 👨‍🍳</h3>
          <p className="text-text-secondary text-sm">Tidak ada pesanan yang perlu diproses saat ini</p>
        </div>
      )}
    </>
  );
}

export default function KitchenPage() {
  return <DashboardLayout><KitchenContent /></DashboardLayout>;
}
