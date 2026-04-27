'use client';
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

function SettingsContent() {
  const [settings, setSettings] = useState({ cafe_name: '', cafe_address: '', cafe_phone: '', cafe_tax_percent: '0' });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => { fetch('/api/settings').then(r => r.json()).then(d => setSettings(prev => ({ ...prev, ...(d.data || {}) }))); }, []);

  const handleSave = async () => {
    setSaving(true);
    await fetch('/api/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings) });
    setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 2000);
  };

  const [resetting, setResetting] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [confirmText, setConfirmText] = useState('');

  const handleReset = async () => {
    if (confirmText !== 'RESET') return;
    setResetting(true);
    try {
      const res = await fetch('/api/settings/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'transactions' }),
      });
      const data = await res.json();
      if (res.ok) {
        setResetDone(true);
        setShowResetConfirm(false);
        setConfirmText('');
        setTimeout(() => setResetDone(false), 3000);
      } else {
        alert(data.error || 'Gagal mereset data');
      }
    } catch {
      alert('Terjadi kesalahan');
    }
    setResetting(false);
  };

  return (
    <>
      <div className="mb-6 animate__animated animate__fadeIn">
        <h1 className="text-2xl lg:text-3xl font-bold text-text-primary">Pengaturan</h1>
        <p className="text-text-secondary text-sm mt-1">Konfigurasi umum aplikasi cafe</p>
      </div>
      <div className="bg-white rounded-2xl border border-border shadow-sm p-6 max-w-2xl animate__animated animate__fadeInUp">
        <div className="space-y-5">
          <div><label className="block text-sm font-medium text-text-secondary mb-1">Nama Cafe</label><input type="text" value={settings.cafe_name} onChange={e => setSettings(p => ({ ...p, cafe_name: e.target.value }))} className="w-full px-4 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" /></div>
          <div><label className="block text-sm font-medium text-text-secondary mb-1">Alamat</label><input type="text" value={settings.cafe_address} onChange={e => setSettings(p => ({ ...p, cafe_address: e.target.value }))} className="w-full px-4 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" /></div>
          <div><label className="block text-sm font-medium text-text-secondary mb-1">Telepon</label><input type="text" value={settings.cafe_phone} onChange={e => setSettings(p => ({ ...p, cafe_phone: e.target.value }))} className="w-full px-4 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" /></div>
          <div><label className="block text-sm font-medium text-text-secondary mb-1">Pajak (%)</label><input type="number" value={settings.cafe_tax_percent} onChange={e => setSettings(p => ({ ...p, cafe_tax_percent: e.target.value }))} className="w-full px-4 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" /></div>
        </div>
        <div className="flex items-center gap-4 mt-6 pt-6 border-t border-border">
          <button onClick={handleSave} disabled={saving} className="px-8 py-2.5 bg-gradient-to-r from-primary to-primary-light text-white rounded-xl text-sm font-medium shadow-lg shadow-primary/30 disabled:opacity-50">{saving ? 'Menyimpan...' : 'Simpan'}</button>
          {saved && <span className="text-sm text-success font-medium animate__animated animate__fadeIn">✅ Tersimpan!</span>}
        </div>
      </div>

      {/* Reset Data Section */}
      <div className="bg-white rounded-2xl border-2 border-red-200 shadow-sm p-6 max-w-2xl mt-6 animate__animated animate__fadeInUp" style={{ animationDelay: '100ms' }}>
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center text-2xl shrink-0">⚠️</div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-red-600">Reset Data Transaksi</h3>
            <p className="text-sm text-text-secondary mt-1">
              Menghapus <strong>semua data pesanan, pembayaran, dan item pesanan</strong>. 
              Status meja akan dikembalikan ke "tersedia". Data menu, kategori, user, dan pengaturan <strong>tidak terhapus</strong>.
            </p>
            {resetDone && (
              <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-xl text-green-700 text-sm font-medium animate__animated animate__fadeIn">
                ✅ Data transaksi berhasil direset!
              </div>
            )}
            {!showResetConfirm ? (
              <button
                onClick={() => setShowResetConfirm(true)}
                className="mt-4 px-6 py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 transition-colors"
              >
                🗑️ Reset Data Transaksi
              </button>
            ) : (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl animate__animated animate__fadeIn">
                <p className="text-sm text-red-700 font-medium mb-3">
                  ⚠️ Aksi ini tidak bisa dibatalkan! Ketik <strong className="font-mono bg-red-100 px-1.5 py-0.5 rounded">RESET</strong> untuk konfirmasi:
                </p>
                <input
                  type="text"
                  value={confirmText}
                  onChange={e => setConfirmText(e.target.value)}
                  placeholder="Ketik RESET"
                  className="w-full px-4 py-2.5 bg-white border-2 border-red-300 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-red-300 mb-3"
                />
                <div className="flex gap-3">
                  <button
                    onClick={handleReset}
                    disabled={confirmText !== 'RESET' || resetting}
                    className="px-6 py-2.5 bg-red-600 text-white rounded-xl text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-red-700 transition-colors"
                  >
                    {resetting ? 'Mereset...' : '🗑️ Ya, Reset Sekarang'}
                  </button>
                  <button
                    onClick={() => { setShowResetConfirm(false); setConfirmText(''); }}
                    className="px-6 py-2.5 bg-white border border-border rounded-xl text-sm font-medium text-text-secondary hover:bg-surface transition-colors"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default function SettingsPage() { return <DashboardLayout><SettingsContent /></DashboardLayout>; }
