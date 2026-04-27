'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function formatRupiah(n) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);
}

function ScanContent() {
  const searchParams = useSearchParams();
  const tableId = searchParams.get('table');

  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tableInfo, setTableInfo] = useState(null);
  const [tableError, setTableError] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [orderType, setOrderType] = useState(tableId ? 'dine_in' : 'take_away');
  const [showCart, setShowCart] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/menu?available=1').then(r => r.json()),
      fetch('/api/categories').then(r => r.json()),
      fetch('/api/settings').then(r => r.json()),
    ]).then(([menuData, catData, settData]) => {
      setMenuItems(menuData.data || []);
      setCategories(catData.data || []);
      setSettings(settData.data || {});
      setLoading(false);
    }).catch(() => setLoading(false));

    // IMPROVEMENT: Validate QR identifier against database
    if (tableId) {
      fetch('/api/tables').then(r => r.json()).then(d => {
        const t = (d.data || []).find(t => t.qr_identifier === tableId);
        if (t) {
          setTableInfo(t);
          setOrderType('dine_in');
        } else {
          setTableError(true);
        }
      });
    }
  }, [tableId]);

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(c => c.menu_item_id === item.id);
      if (existing) return prev.map(c => c.menu_item_id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      return [...prev, { menu_item_id: item.id, name: item.name, price: Number(item.price), quantity: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(c => c.menu_item_id === id ? { ...c, quantity: Math.max(0, c.quantity + delta) } : c).filter(c => c.quantity > 0));
  };

  const cartTotal = cart.reduce((s, c) => s + c.price * c.quantity, 0);
  const cartCount = cart.reduce((s, c) => s + c.quantity, 0);

  const handleOrder = async () => {
    if (cart.length === 0) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart,
          table_id: tableInfo?.id || null,
          order_type: orderType,
          customer_name: customerName || 'Customer',
        }),
      });
      const data = await res.json();
      if (res.ok) { setOrderPlaced(data); setCart([]); setShowCart(false); }
      else alert(data.error);
    } catch { alert('Gagal memesan. Silahkan coba lagi.'); }
    setSubmitting(false);
  };

  const filtered = menuItems.filter(i => activeCategory === 'all' || i.category_id === Number(activeCategory));

  // Error: Invalid QR code / table not found
  if (tableError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F8F9FE] via-[#EDE9FE] to-[#F0F9FF] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 shadow-xl max-w-md w-full text-center animate__animated animate__shakeX">
          <div className="w-20 h-20 mx-auto rounded-full bg-red-100 flex items-center justify-center text-4xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-text-primary mb-2">Meja Tidak Ditemukan</h2>
          <p className="text-text-secondary mb-4">QR Code yang Anda scan tidak valid atau meja tidak terdaftar.</p>
          <p className="text-sm text-text-muted">Silahkan hubungi pelayan untuk bantuan.</p>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F8F9FE] via-[#EDE9FE] to-[#F0F9FF] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-3xl animate-pulse mb-4">☕</div>
          <p className="text-text-secondary text-sm">Memuat menu...</p>
        </div>
      </div>
    );
  }

  // Order success
  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F8F9FE] via-[#EDE9FE] to-[#F0F9FF] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 shadow-xl max-w-md w-full text-center animate__animated animate__bounceIn">
          <div className="w-20 h-20 mx-auto rounded-full bg-green-100 flex items-center justify-center text-4xl mb-4">✅</div>
          <h2 className="text-2xl font-bold text-text-primary mb-2">Pesanan Diterima!</h2>
          <p className="text-text-secondary mb-4">Pesanan Anda sedang diproses</p>
          <div className="bg-surface rounded-xl p-4 mb-4">
            <p className="text-sm text-text-muted">Nomor Pesanan</p>
            <p className="text-lg font-bold font-mono text-primary">{orderPlaced.order_number}</p>
          </div>
          {tableInfo && <p className="text-sm text-text-secondary">📍 Meja {tableInfo.table_number}</p>}
          <p className="text-sm text-text-muted mt-4">Silahkan tunggu, pesanan akan diantarkan ke meja Anda.</p>
          <button onClick={() => setOrderPlaced(null)} className="mt-6 px-6 py-2.5 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary-dark transition-colors">
            Pesan Lagi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F8F9FE] via-[#EDE9FE] to-[#F0F9FF]">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-border sticky top-0 z-30 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-text-primary flex items-center gap-2">☕ {settings.cafe_name || 'Cafe Dentz'}</h1>
            {tableInfo && <p className="text-xs text-text-muted">📍 Meja {tableInfo.table_number} • {orderType === 'dine_in' ? 'Dine In' : 'Take Away'}</p>}
            {!tableId && <p className="text-xs text-text-muted">Take Away</p>}
          </div>
          <div className="flex items-center gap-2">
            {/* Order type toggle for non-QR access */}
            {!tableId && (
              <select value={orderType} onChange={e => setOrderType(e.target.value)}
                className="px-3 py-1.5 bg-surface border border-border rounded-lg text-xs">
                <option value="take_away">🛍️ Take Away</option>
                <option value="dine_in">🍽️ Dine In</option>
              </select>
            )}
            {cartCount > 0 && (
              <button onClick={() => setShowCart(!showCart)} className="relative px-4 py-2 bg-primary text-white rounded-xl text-sm font-medium shadow-lg shadow-primary/30">
                🛒 {cartCount} item
                <span className="ml-2 font-bold">{formatRupiah(cartTotal)}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-4">
        {/* Category Filter */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
          <button onClick={() => setActiveCategory('all')}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${activeCategory === 'all' ? 'bg-primary text-white shadow-md shadow-primary/30' : 'bg-white border border-border text-text-secondary hover:bg-surface'}`}>
            Semua
          </button>
          {categories.filter(c => c.is_active).map(c => (
            <button key={c.id} onClick={() => setActiveCategory(String(c.id))}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${activeCategory === String(c.id) ? 'bg-primary text-white shadow-md shadow-primary/30' : 'bg-white border border-border text-text-secondary hover:bg-surface'}`}>
              {c.icon} {c.name}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-2 gap-3">
          {filtered.map(item => {
            const inCart = cart.find(c => c.menu_item_id === item.id);
            return (
              <div key={item.id} onClick={() => addToCart(item)}
                className="bg-white rounded-2xl border border-border overflow-hidden hover:shadow-md transition-all cursor-pointer active:scale-95">
                <div className="h-28 bg-surface flex items-center justify-center overflow-hidden">
                  {item.image ? <img src={item.image} alt="" className="w-full h-full object-cover" />
                    : <span className="text-4xl opacity-40">{categories.find(c => c.id === item.category_id)?.icon || '🍽️'}</span>}
                </div>
                <div className="p-3">
                  <h3 className="text-sm font-semibold text-text-primary line-clamp-1">{item.name}</h3>
                  <p className="text-xs text-text-muted line-clamp-1">{item.description}</p>
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-sm font-bold text-primary">{formatRupiah(item.price)}</p>
                    {inCart && <span className="w-6 h-6 bg-primary text-white rounded-full text-xs flex items-center justify-center font-bold animate__animated animate__bounceIn">{inCart.quantity}</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20 text-text-muted">
            <p className="text-4xl mb-3">🔍</p>
            <p>Menu tidak ditemukan</p>
          </div>
        )}
      </div>

      {/* Cart Bottom Sheet */}
      {showCart && cartCount > 0 && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowCart(false)} />
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-6 max-h-[80vh] overflow-y-auto animate__animated animate__slideInUp animate__faster">
            <div className="w-12 h-1.5 bg-border rounded-full mx-auto mb-4" />
            <h3 className="text-lg font-bold text-text-primary mb-4">Pesanan Anda</h3>
            <input type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Nama Anda (opsional)"
              className="w-full px-4 py-2.5 bg-surface border border-border rounded-xl text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-primary/30" />
            <div className="space-y-2 mb-4">
              {cart.map(c => (
                <div key={c.menu_item_id} className="flex items-center justify-between p-3 bg-surface rounded-xl">
                  <div className="flex-1"><p className="text-sm font-medium">{c.name}</p><p className="text-xs text-primary">{formatRupiah(c.price)}</p></div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQty(c.menu_item_id, -1)} className="w-7 h-7 rounded-lg bg-white border border-border flex items-center justify-center text-xs hover:bg-danger hover:text-white hover:border-danger transition-colors">-</button>
                    <span className="text-sm font-bold w-6 text-center">{c.quantity}</span>
                    <button onClick={() => updateQty(c.menu_item_id, 1)} className="w-7 h-7 rounded-lg bg-white border border-border flex items-center justify-center text-xs hover:bg-primary hover:text-white hover:border-primary transition-colors">+</button>
                  </div>
                  <p className="text-sm font-bold ml-3 w-20 text-right">{formatRupiah(c.price * c.quantity)}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-border mb-4">
              <span className="text-text-secondary">Total</span>
              <span className="text-xl font-bold">{formatRupiah(cartTotal)}</span>
            </div>
            <button onClick={handleOrder} disabled={submitting}
              className="w-full py-3.5 bg-gradient-to-r from-primary to-primary-light text-white font-semibold rounded-xl shadow-lg shadow-primary/30 disabled:opacity-50 hover:shadow-xl transition-all">
              {submitting ? 'Memproses...' : 'Pesan Sekarang'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ScanPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><p>Memuat...</p></div>}>
      <ScanContent />
    </Suspense>
  );
}
