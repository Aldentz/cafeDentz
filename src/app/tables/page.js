'use client';
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import Modal from '@/components/Modal';
import { HiPlus, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';

function TablesContent() {
  const [tables, setTables] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ table_number: '', capacity: 4, qr_identifier: '', status: 'available' });

  const fetchData = () => fetch('/api/tables').then(r => r.json()).then(d => setTables(d.data || []));
  useEffect(() => { fetchData(); }, []);

  const openAdd = () => { const num = tables.length + 1; setEditing(null); setForm({ table_number: `T${String(num).padStart(2, '0')}`, capacity: 4, qr_identifier: `table-${String(num).padStart(3, '0')}`, status: 'available' }); setShowModal(true); };
  const openEdit = (t) => { setEditing(t); setForm({ table_number: t.table_number, capacity: t.capacity, qr_identifier: t.qr_identifier, status: t.status }); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = editing ? `/api/tables/${editing.id}` : '/api/tables';
    await fetch(url, { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setShowModal(false); fetchData();
  };

  const handleDelete = async (id) => { if (!confirm('Yakin ingin menghapus meja ini?')) return; await fetch(`/api/tables/${id}`, { method: 'DELETE' }); fetchData(); };
  const statusColors = { available: 'bg-green-100 text-green-800 border-green-200', occupied: 'bg-red-100 text-red-800 border-red-200', reserved: 'bg-yellow-100 text-yellow-800 border-yellow-200' };
  const statusLabels = { available: 'Tersedia', occupied: 'Terpakai', reserved: 'Dipesan' };

  return (
    <>
      <div className="flex items-center justify-between mb-6 animate__animated animate__fadeIn">
        <div><h1 className="text-2xl lg:text-3xl font-bold text-text-primary">Kelola Meja</h1><p className="text-text-secondary text-sm mt-1">Atur meja cafe dan QR identifier</p></div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-light text-white rounded-xl text-sm font-medium shadow-lg shadow-primary/30"><HiPlus size={18} /> Tambah Meja</button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {tables.map((t, i) => (
          <div key={t.id} className={`bg-white rounded-2xl border-2 p-5 text-center hover:shadow-lg transition-all animate__animated animate__fadeInUp ${statusColors[t.status]}`} style={{ animationDelay: `${i * 50}ms` }}>
            <div className="text-4xl mb-2">🪑</div>
            <h3 className="text-xl font-bold text-text-primary">Meja {t.table_number}</h3>
            <p className="text-sm text-text-secondary mt-1">{t.capacity} orang</p>
            <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium ${statusColors[t.status]}`}>{statusLabels[t.status]}</span>
            <p className="text-[10px] text-text-muted mt-2 font-mono">{t.qr_identifier}</p>
            <div className="flex justify-center gap-2 mt-3 pt-3 border-t border-border/50">
              <button onClick={() => openEdit(t)} className="p-2 rounded-lg hover:bg-blue-50 text-blue-500"><HiOutlinePencil size={16} /></button>
              <button onClick={() => handleDelete(t.id)} className="p-2 rounded-lg hover:bg-red-50 text-red-500"><HiOutlineTrash size={16} /></button>
            </div>
          </div>
        ))}
      </div>
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? '✏️ Edit Meja' : '➕ Tambah Meja'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="block text-sm font-medium text-text-secondary mb-1">Nomor Meja *</label><input type="text" value={form.table_number} onChange={e => setForm(p => ({ ...p, table_number: e.target.value }))} required className="w-full px-4 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" /></div>
          <div><label className="block text-sm font-medium text-text-secondary mb-1">Kapasitas *</label><input type="number" value={form.capacity} onChange={e => setForm(p => ({ ...p, capacity: Number(e.target.value) }))} required className="w-full px-4 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" /></div>
          <div><label className="block text-sm font-medium text-text-secondary mb-1">QR Identifier *</label><input type="text" value={form.qr_identifier} onChange={e => setForm(p => ({ ...p, qr_identifier: e.target.value }))} required className="w-full px-4 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" /></div>
          <div><label className="block text-sm font-medium text-text-secondary mb-1">Status</label><select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))} className="w-full px-4 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"><option value="available">Tersedia</option><option value="occupied">Terpakai</option><option value="reserved">Dipesan</option></select></div>
          <div className="flex justify-end gap-3 pt-4 border-t border-border"><button type="button" onClick={() => setShowModal(false)} className="px-6 py-2.5 bg-surface rounded-xl text-sm font-medium text-text-secondary">Batal</button><button type="submit" className="px-6 py-2.5 bg-gradient-to-r from-primary to-primary-light text-white rounded-xl text-sm font-medium shadow-lg shadow-primary/30">{editing ? 'Simpan' : 'Tambah'}</button></div>
        </form>
      </Modal>
    </>
  );
}

export default function TablesPage() { return <DashboardLayout><TablesContent /></DashboardLayout>; }
