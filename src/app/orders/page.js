'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import Modal from '@/components/Modal';
import { HiOutlineSearch, HiPlus, HiMinus, HiOutlineTrash, HiOutlineShoppingCart } from 'react-icons/hi';

function formatRupiah(n) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);
}

function OrdersContent({ user }) {
  const userRole = user?.role || 'kasir';
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tables, setTables] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [orderType, setOrderType] = useState('dine_in');
  const [selectedTable, setSelectedTable] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [notes, setNotes] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const [currentOrder, setCurrentOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('tunai');
  const [amountPaid, setAmountPaid] = useState('');
  const [paymentResult, setPaymentResult] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [showOrders, setShowOrders] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [newOrderCount, setNewOrderCount] = useState(0);
  const [statusNotification, setStatusNotification] = useState(null);
  const lastOrderIdRef = useRef(0);
  const prevReadyCountRef = useRef(0);
  const pollIntervalRef = useRef(null);

  useEffect(() => {
    fetch('/api/menu?available=1').then(r => r.json()).then(d => setMenuItems(d.data || []));
    fetch('/api/categories').then(r => r.json()).then(d => setCategories(d.data || []));
    fetch('/api/tables').then(r => r.json()).then(d => setTables(d.data || []));
    fetchOrders();
  }, []);

  const fetchOrders = useCallback(() => {
    fetch('/api/orders?limit=30').then(r => r.json()).then(d => {
      const orders = d.data || [];
      setRecentOrders(orders);
      if (orders.length > 0 && lastOrderIdRef.current > 0) {
        const newOnes = orders.filter(o => o.id > lastOrderIdRef.current && o.status === 'pending');
        if (newOnes.length > 0) setNewOrderCount(prev => prev + newOnes.length);
      }
      if (orders.length > 0) lastOrderIdRef.current = Math.max(...orders.map(o => o.id));
      
      // Detect status changes: new ready orders (dapur finished cooking)
      const currentReadyCount = orders.filter(o => o.status === 'ready').length;
      if (prevReadyCountRef.current >= 0 && currentReadyCount > prevReadyCountRef.current && prevReadyCountRef.current > 0) {
        const diff = currentReadyCount - prevReadyCountRef.current;
        setStatusNotification({ message: `${diff} pesanan siap untuk dibayar!`, icon: '✅' });
        setTimeout(() => setStatusNotification(null), 5000);
      }
      prevReadyCountRef.current = currentReadyCount;
    });
  }, []);

  // IMPROVEMENT: Auto-refresh orders every 10 seconds
  useEffect(() => {
    pollIntervalRef.current = setInterval(fetchOrders, 10000);
    return () => clearInterval(pollIntervalRef.current);
  }, [fetchOrders]);

  const filteredItems = menuItems.filter(item => {
    const matchCat = activeCategory === 'all' || item.category_id === Number(activeCategory);
    const matchSearch = !search || item.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(c => c.menu_item_id === item.id);
      if (existing) return prev.map(c => c.menu_item_id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      return [...prev, { menu_item_id: item.id, name: item.name, price: Number(item.price), quantity: 1, image: item.image }];
    });
  };

  const updateQty = (menuItemId, delta) => {
    setCart(prev => prev.map(c => {
      if (c.menu_item_id === menuItemId) { const nq = c.quantity + delta; return nq > 0 ? { ...c, quantity: nq } : c; }
      return c;
    }).filter(c => c.quantity > 0));
  };

  const removeFromCart = (menuItemId) => setCart(prev => prev.filter(c => c.menu_item_id !== menuItemId));
  const cartTotal = cart.reduce((s, c) => s + c.price * c.quantity, 0);
  const cartCount = cart.reduce((s, c) => s + c.quantity, 0);

  const handleSubmitOrder = async () => {
    if (cart.length === 0) return;
    if (orderType === 'dine_in' && !selectedTable) { alert('Pilih meja untuk Dine In'); return; }
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cart, table_id: orderType === 'dine_in' ? Number(selectedTable) : null, order_type: orderType, customer_name: customerName || 'Customer', notes }),
      });
      const data = await res.json();
      if (res.ok) {
        setOrderSuccess({ order_number: data.order_number, total: cartTotal });
        setCart([]); setSelectedTable(''); setCustomerName(''); setNotes(''); setShowCart(false);
        fetchOrders();
        fetch('/api/tables').then(r => r.json()).then(d => setTables(d.data || []));
        setTimeout(() => setOrderSuccess(null), 4000);
      }
      else alert(data.error || 'Gagal membuat pesanan');
    } catch { alert('Terjadi kesalahan'); }
    finally { setSubmitting(false); }
  };

  const handlePayment = async () => {
    if (paymentMethod === 'tunai' && Number(amountPaid) < currentOrder.total) { alert('Jumlah pembayaran kurang!'); return; }
    setSubmitting(true);
    try {
      const res = await fetch('/api/payments', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_id: currentOrder.id, payment_method: paymentMethod, amount_paid: paymentMethod === 'tunai' ? Number(amountPaid) : currentOrder.total }),
      });
      const data = await res.json();
      if (res.ok) { setPaymentResult(data); setCart([]); setSelectedTable(''); setCustomerName(''); setNotes(''); fetchOrders(); fetch('/api/tables').then(r => r.json()).then(d => setTables(d.data || [])); }
      else alert(data.error);
    } catch { alert('Terjadi kesalahan'); }
    finally { setSubmitting(false); }
  };

  const closePayment = () => { setShowPayment(false); setPaymentResult(null); setCurrentOrder(null); setAmountPaid(''); setPaymentMethod('tunai'); };
  const quickAmounts = [50000, 100000, 150000, 200000, 250000, 300000];
  const statusColors = { pending: 'bg-yellow-100 text-yellow-800', confirmed: 'bg-blue-100 text-blue-800', preparing: 'bg-orange-100 text-orange-800', ready: 'bg-green-100 text-green-800', completed: 'bg-emerald-100 text-emerald-800', cancelled: 'bg-red-100 text-red-800' };

  const updateOrderStatus = async (orderId, status) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
      if (!res.ok) {
        const data = await res.json();
        alert(data.error || 'Gagal mengupdate status pesanan');
        return;
      }
      fetchOrders();
      fetch('/api/tables').then(r => r.json()).then(d => setTables(d.data || []));
    } catch {
      alert('Terjadi kesalahan koneksi');
    }
  };

  // Open payment modal from order list (when status is 'ready')
  const openPaymentFromOrder = (order) => {
    setCurrentOrder({ id: order.id, order_number: order.order_number, total: Number(order.total) });
    setPaymentMethod('tunai');
    setAmountPaid('');
    setPaymentResult(null);
    setShowOrders(false);
    setShowPayment(true);
  };

  const pendingCount = recentOrders.filter(o => o.status === 'pending').length;
  const readyCount = recentOrders.filter(o => o.status === 'ready').length;
  const confirmedCount = recentOrders.filter(o => o.status === 'confirmed').length;
  const preparingCount = recentOrders.filter(o => o.status === 'preparing').length;
  // Badge shows total orders needing attention from kasir (pending to confirm + ready to pay)
  const actionCount = pendingCount + readyCount;

  return (
    <>
      {/* Order Success Notification */}
      {orderSuccess && (
        <div className="fixed top-4 right-4 z-50 bg-white border-2 border-green-300 rounded-2xl p-5 shadow-2xl max-w-sm animate__animated animate__slideInRight">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-xl shrink-0">✅</div>
            <div>
              <h4 className="font-bold text-text-primary">Pesanan Dibuat!</h4>
              <p className="text-sm text-text-secondary mt-0.5">#{orderSuccess.order_number}</p>
              <p className="text-sm font-semibold text-primary mt-1">{formatRupiah(orderSuccess.total)}</p>
              <p className="text-xs text-text-muted mt-1">Cek di "Pesanan" untuk proses</p>
            </div>
            <button onClick={() => setOrderSuccess(null)} className="text-text-muted hover:text-text-primary text-lg">×</button>
          </div>
        </div>
      )}

      {/* Status Change Notification */}
      {statusNotification && (
        <div className={`fixed ${orderSuccess ? 'top-28' : 'top-4'} right-4 z-50 bg-white border-2 border-emerald-300 rounded-2xl p-5 shadow-2xl max-w-sm animate__animated animate__slideInRight`}>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-xl shrink-0 animate__animated animate__pulse animate__infinite">{statusNotification.icon}</div>
            <div>
              <h4 className="font-bold text-text-primary">Status Berubah!</h4>
              <p className="text-sm text-text-secondary mt-0.5">{statusNotification.message}</p>
            </div>
            <button onClick={() => setStatusNotification(null)} className="text-text-muted hover:text-text-primary text-lg">×</button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 animate__animated animate__fadeIn">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-text-primary">Pemesanan</h1>
          <p className="text-text-secondary text-sm mt-1">Pilih menu dan buat pesanan baru</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => { setShowOrders(true); setNewOrderCount(0); }} className="relative px-4 py-2.5 bg-white border border-border rounded-xl text-sm font-medium text-text-primary hover:bg-surface transition-colors">
            📋 Pesanan ({recentOrders.length})
            {actionCount > 0 && (
              <span className="absolute -top-2 -right-2 w-6 h-6 bg-danger text-white text-xs rounded-full flex items-center justify-center font-bold animate__animated animate__bounceIn">
                {actionCount}
              </span>
            )}
          </button>
          <button onClick={() => setShowCart(true)} className="relative px-4 py-2.5 bg-gradient-to-r from-primary to-primary-light text-white rounded-xl text-sm font-medium shadow-lg shadow-primary/30">
            <HiOutlineShoppingCart size={18} className="inline mr-2" />Keranjang
            {cartCount > 0 && <span className="absolute -top-2 -right-2 w-6 h-6 bg-danger text-white text-xs rounded-full flex items-center justify-center font-bold">{cartCount}</span>}
          </button>
        </div>
      </div>

      {/* Order Type & Table */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="flex bg-white rounded-xl border border-border overflow-hidden">
          <button onClick={() => setOrderType('dine_in')} className={`px-4 py-2.5 text-sm font-medium transition-all ${orderType === 'dine_in' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-surface'}`}>🍽️ Dine In</button>
          <button onClick={() => setOrderType('take_away')} className={`px-4 py-2.5 text-sm font-medium transition-all ${orderType === 'take_away' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-surface'}`}>🛍️ Take Away</button>
        </div>
        {orderType === 'dine_in' && (
          <select value={selectedTable} onChange={e => setSelectedTable(e.target.value)} className="px-4 py-2.5 bg-white border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
            <option value="">Pilih Meja</option>
            {tables.filter(t => t.status === 'available').map(t => <option key={t.id} value={t.id}>Meja {t.table_number} ({t.capacity} orang)</option>)}
          </select>
        )}
        <input type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Nama Pelanggan (opsional)" className="px-4 py-2.5 bg-white border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 w-48" />
      </div>

      {/* Search & Category */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari menu..." className="w-full pl-11 pr-4 py-2.5 bg-white border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setActiveCategory('all')} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeCategory === 'all' ? 'bg-primary text-white shadow-md' : 'bg-white border border-border text-text-secondary'}`}>Semua</button>
          {categories.filter(c => c.is_active).map(cat => (
            <button key={cat.id} onClick={() => setActiveCategory(String(cat.id))} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeCategory === String(cat.id) ? 'bg-primary text-white shadow-md' : 'bg-white border border-border text-text-secondary'}`}>{cat.icon} {cat.name}</button>
          ))}
        </div>
      </div>

      {/* Menu Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {filteredItems.map((item, i) => {
          const inCart = cart.find(c => c.menu_item_id === item.id);
          return (
            <div key={item.id} className="bg-white rounded-2xl border border-border overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer group animate__animated animate__fadeInUp" style={{ animationDelay: `${i * 30}ms` }} onClick={() => addToCart(item)}>
              <div className="relative h-36 bg-gradient-to-br from-surface to-border overflow-hidden">
                {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" /> : <div className="w-full h-full flex items-center justify-center text-5xl opacity-50">{categories.find(c => c.id === item.category_id)?.icon || '🍽️'}</div>}
                {inCart && <div className="absolute top-2 right-2 w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold shadow-lg">{inCart.quantity}</div>}
              </div>
              <div className="p-3">
                <h3 className="text-sm font-semibold text-text-primary line-clamp-1">{item.name}</h3>
                <p className="text-xs text-text-muted line-clamp-1 mt-0.5">{item.description}</p>
                <p className="text-sm font-bold text-primary mt-2">{formatRupiah(item.price)}</p>
              </div>
            </div>
          );
        })}
      </div>
      {filteredItems.length === 0 && <div className="text-center py-20 text-text-muted"><p className="text-4xl mb-3">🔍</p><p>Menu tidak ditemukan</p></div>}

      {/* Cart Modal */}
      <Modal isOpen={showCart} onClose={() => setShowCart(false)} title="🛒 Keranjang Pesanan" size="lg">
        {cart.length === 0 ? <div className="text-center py-12 text-text-muted"><p className="text-4xl mb-3">🛒</p><p>Keranjang masih kosong</p></div> : (
          <>
            <div className="space-y-3 mb-6">
              {cart.map(item => (
                <div key={item.menu_item_id} className="flex items-center gap-4 p-3 bg-surface rounded-xl">
                  <div className="w-14 h-14 rounded-xl bg-white border border-border flex items-center justify-center text-2xl shrink-0 overflow-hidden">{item.image ? <img src={item.image} alt="" className="w-full h-full object-cover" /> : '🍽️'}</div>
                  <div className="flex-1 min-w-0"><p className="text-sm font-semibold truncate">{item.name}</p><p className="text-sm text-primary font-medium">{formatRupiah(item.price)}</p></div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQty(item.menu_item_id, -1)} className="w-8 h-8 rounded-lg bg-white border border-border flex items-center justify-center hover:bg-danger hover:text-white transition-colors"><HiMinus size={14} /></button>
                    <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                    <button onClick={() => updateQty(item.menu_item_id, 1)} className="w-8 h-8 rounded-lg bg-white border border-border flex items-center justify-center hover:bg-primary hover:text-white transition-colors"><HiPlus size={14} /></button>
                    <button onClick={() => removeFromCart(item.menu_item_id)} className="w-8 h-8 rounded-lg text-text-muted hover:text-danger hover:bg-red-50 flex items-center justify-center ml-1"><HiOutlineTrash size={16} /></button>
                  </div>
                  <p className="text-sm font-bold w-24 text-right">{formatRupiah(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Catatan pesanan (opsional)" rows={2} className="w-full px-4 py-3 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 mb-4 resize-none" />
            <div className="flex items-center justify-between pt-4 border-t border-border">
              <div><p className="text-sm text-text-secondary">Total ({cartCount} item)</p><p className="text-2xl font-bold">{formatRupiah(cartTotal)}</p></div>
              <button onClick={handleSubmitOrder} disabled={submitting} className="px-8 py-3 bg-gradient-to-r from-primary to-primary-light text-white font-semibold rounded-xl shadow-lg disabled:opacity-50">{submitting ? 'Memproses...' : 'Buat Pesanan'}</button>
            </div>
          </>
        )}
      </Modal>

      {/* Payment Modal */}
      <Modal isOpen={showPayment} onClose={closePayment} title="💳 Pembayaran" size="md">
        {paymentResult ? (
          <div className="text-center py-6 animate__animated animate__bounceIn">
            <div className="w-20 h-20 mx-auto rounded-full bg-green-100 flex items-center justify-center text-4xl mb-4">✅</div>
            <h3 className="text-xl font-bold mb-2">Pembayaran Berhasil!</h3>
            <p className="text-text-secondary mb-4">Order #{currentOrder?.order_number}</p>
            <div className="bg-surface rounded-xl p-4 text-left space-y-2 mb-6">
              <div className="flex justify-between text-sm"><span className="text-text-secondary">Total</span><span className="font-semibold">{formatRupiah(paymentResult.amount_due)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-text-secondary">Dibayar</span><span className="font-semibold">{formatRupiah(paymentResult.amount_paid)}</span></div>
              {paymentResult.change_amount > 0 && <div className="flex justify-between text-sm pt-2 border-t border-border"><span className="font-medium">Kembalian</span><span className="font-bold text-success text-lg">{formatRupiah(paymentResult.change_amount)}</span></div>}
            </div>
            <button onClick={closePayment} className="px-8 py-3 bg-gradient-to-r from-primary to-primary-light text-white font-semibold rounded-xl shadow-lg">Selesai</button>
          </div>
        ) : (
          <div>
            <div className="bg-surface rounded-xl p-4 mb-6">
              <p className="text-sm text-text-secondary">Order #{currentOrder?.order_number}</p>
              <p className="text-2xl font-bold mt-1">{formatRupiah(currentOrder?.total || 0)}</p>
            </div>
            <div className="mb-6">
              <label className="text-sm font-medium text-text-secondary block mb-3">Metode Pembayaran</label>
              <div className="flex gap-3">
                <button onClick={() => setPaymentMethod('tunai')} className={`flex-1 py-3 rounded-xl text-sm font-semibold border-2 transition-all ${paymentMethod === 'tunai' ? 'border-primary bg-primary/5 text-primary' : 'border-border text-text-secondary'}`}>💵 Tunai</button>
                <button onClick={() => setPaymentMethod('non_tunai')} className={`flex-1 py-3 rounded-xl text-sm font-semibold border-2 transition-all ${paymentMethod === 'non_tunai' ? 'border-primary bg-primary/5 text-primary' : 'border-border text-text-secondary'}`}>💳 Non-Tunai</button>
              </div>
            </div>
            {paymentMethod === 'tunai' && (
              <>
                <div className="mb-4">
                  <label className="text-sm font-medium text-text-secondary block mb-2">Jumlah Uang Diterima</label>
                  <input type="number" value={amountPaid} onChange={e => setAmountPaid(e.target.value)} placeholder="Masukkan jumlah uang" className="w-full px-4 py-3 bg-surface border border-border rounded-xl text-lg font-bold focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {quickAmounts.map(amt => <button key={amt} onClick={() => setAmountPaid(String(amt))} className="py-2.5 bg-white border border-border rounded-xl text-sm font-medium hover:bg-primary hover:text-white hover:border-primary transition-all">{formatRupiah(amt)}</button>)}
                </div>
                {amountPaid && Number(amountPaid) >= (currentOrder?.total || 0) && (
                  <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4">
                    <p className="text-sm text-green-600">Kembalian</p>
                    <p className="text-2xl font-bold text-green-700">{formatRupiah(Number(amountPaid) - (currentOrder?.total || 0))}</p>
                  </div>
                )}
              </>
            )}
            <button onClick={handlePayment} disabled={submitting || (paymentMethod === 'tunai' && (!amountPaid || Number(amountPaid) < (currentOrder?.total || 0)))} className="w-full py-3 bg-gradient-to-r from-success to-emerald-400 text-white font-semibold rounded-xl shadow-lg disabled:opacity-50">{submitting ? 'Memproses...' : `Bayar ${formatRupiah(currentOrder?.total || 0)}`}</button>
          </div>
        )}
      </Modal>

      {/* Recent Orders Modal */}
      <Modal isOpen={showOrders} onClose={() => setShowOrders(false)} title="📋 Riwayat Pesanan" size="xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border">
              <th className="text-left py-3 px-3 text-text-secondary font-medium">Order</th>
              <th className="text-left py-3 px-3 text-text-secondary font-medium">Tipe</th>
              <th className="text-left py-3 px-3 text-text-secondary font-medium">Pelanggan</th>
              <th className="text-left py-3 px-3 text-text-secondary font-medium">Total</th>
              <th className="text-left py-3 px-3 text-text-secondary font-medium">Status</th>
              <th className="text-left py-3 px-3 text-text-secondary font-medium">Aksi</th>
            </tr></thead>
            <tbody>
              {recentOrders.map(order => (
                <tr key={order.id} className="border-b border-border/50 hover:bg-surface">
                  <td className="py-3 px-3 font-mono text-xs">{order.order_number}</td>
                  <td className="py-3 px-3">{order.order_type === 'dine_in' ? '🍽️' : '🛍️'} {order.table_number ? `Meja ${order.table_number}` : 'Take Away'}</td>
                  <td className="py-3 px-3">{order.customer_name}</td>
                  <td className="py-3 px-3 font-semibold">{formatRupiah(order.total)}</td>
                  <td className="py-3 px-3"><span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[order.status] || 'bg-gray-100'}`}>{order.status}</span></td>
                  <td className="py-3 px-3">
                    {order.status === 'pending' && <div className="flex gap-1"><button onClick={() => updateOrderStatus(order.id, 'confirmed')} className="px-2 py-1 text-xs bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100">Konfirmasi</button><button onClick={() => updateOrderStatus(order.id, 'cancelled')} className="px-2 py-1 text-xs bg-red-50 text-red-600 rounded-lg hover:bg-red-100">Batal</button></div>}
                    {order.status === 'confirmed' && userRole !== 'kasir' && <button onClick={() => updateOrderStatus(order.id, 'preparing')} className="px-2 py-1 text-xs bg-orange-50 text-orange-600 rounded-lg hover:bg-orange-100">Proses</button>}
                    {order.status === 'confirmed' && userRole === 'kasir' && <span className="text-xs text-text-muted italic">Menunggu dapur</span>}
                    {order.status === 'preparing' && userRole !== 'kasir' && <button onClick={() => updateOrderStatus(order.id, 'ready')} className="px-2 py-1 text-xs bg-green-50 text-green-600 rounded-lg hover:bg-green-100">Siap</button>}
                    {order.status === 'preparing' && userRole === 'kasir' && <span className="text-xs text-text-muted italic">Sedang diproses</span>}
                    {order.status === 'ready' && <button onClick={() => openPaymentFromOrder(order)} className="px-2 py-1 text-xs bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100">💳 Bayar & Selesai</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Modal>
    </>
  );
}

export default function OrdersPage() {
  return <DashboardLayout>{({ user }) => <OrdersContent user={user} />}</DashboardLayout>;
}
