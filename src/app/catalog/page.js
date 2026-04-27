'use client';
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

function formatRupiah(n) { return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n); }

function CatalogContent() {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [settings, setSettings] = useState({});

  useEffect(() => {
    fetch('/api/menu?available=1').then(r => r.json()).then(d => setMenuItems(d.data || []));
    fetch('/api/categories').then(r => r.json()).then(d => setCategories(d.data || []));
    fetch('/api/settings').then(r => r.json()).then(d => setSettings(d.data || {}));
  }, []);

  const handlePrint = () => window.print();
  const groupedItems = categories.filter(c => c.is_active).map(cat => ({ ...cat, items: menuItems.filter(item => item.category_id === cat.id) })).filter(g => g.items.length > 0);

  return (
    <>
      <div className="flex items-center justify-between mb-6 no-print animate__animated animate__fadeIn">
        <div><h1 className="text-2xl lg:text-3xl font-bold text-text-primary">Katalog Menu</h1><p className="text-text-secondary text-sm mt-1">Preview dan cetak katalog menu cafe</p></div>
        <button onClick={handlePrint} className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-primary to-primary-light text-white rounded-xl text-sm font-medium shadow-lg shadow-primary/30">🖨️ Cetak Katalog</button>
      </div>
      <div className="bg-white rounded-2xl border border-border shadow-sm p-8 print:shadow-none print:border-none print:p-0">
        <div className="text-center mb-8 pb-6 border-b-2 border-border print:border-black">
          <h1 className="text-3xl font-bold text-text-primary">{settings.cafe_name || 'Cafe Dentz'}</h1>
          <p className="text-text-secondary mt-1">{settings.cafe_address}</p>
          {settings.cafe_phone && <p className="text-text-muted text-sm mt-1">📞 {settings.cafe_phone}</p>}
          <p className="text-xs text-text-muted mt-3">— MENU —</p>
        </div>
        {groupedItems.map(group => (
          <div key={group.id} className="mb-8">
            <h2 className="text-xl font-bold text-text-primary mb-4 flex items-center gap-2"><span className="text-2xl">{group.icon}</span> {group.name}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 print:grid-cols-2">
              {group.items.map(item => (
                <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl border border-border/50 print:border-gray-200">
                  <div className="w-14 h-14 rounded-lg bg-surface border border-border overflow-hidden flex items-center justify-center shrink-0">{item.image ? <img src={item.image} alt="" className="w-full h-full object-cover" /> : <span className="text-2xl opacity-50">{group.icon}</span>}</div>
                  <div className="flex-1 min-w-0"><h3 className="text-sm font-semibold">{item.name}</h3><p className="text-xs text-text-muted line-clamp-1">{item.description}</p></div>
                  <p className="text-sm font-bold text-primary shrink-0 print:text-black">{formatRupiah(item.price)}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className="text-center pt-6 mt-8 border-t-2 border-border print:border-black">
          <p className="text-sm text-text-muted">Terima kasih telah berkunjung!</p>
          <p className="text-xs text-text-muted mt-1">Scan QR Code di meja untuk memesan</p>
        </div>
      </div>
    </>
  );
}

export default function CatalogPage() { return <DashboardLayout><CatalogContent /></DashboardLayout>; }
