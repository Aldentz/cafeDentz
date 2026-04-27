'use client';
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import Modal from '@/components/Modal';
import { HiPlus, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';

function CategoriesContent() {
  const [cats, setCats] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', icon: '🍽️', sort_order: 0, is_active: 1 });

  const fetchData = () => fetch('/api/categories').then(r => r.json()).then(d => setCats(d.data || []));
  useEffect(() => { fetchData(); }, []);

  const openAdd = () => { setEditing(null); setForm({ name: '', description: '', icon: '🍽️', sort_order: 0, is_active: 1 }); setShowModal(true); };
  const openEdit = (c) => { setEditing(c); setForm({ name: c.name, description: c.description || '', icon: c.icon || '🍽️', sort_order: c.sort_order, is_active: c.is_active }); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = editing ? `/api/categories/${editing.id}` : '/api/categories';
    await fetch(url, { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setShowModal(false); fetchData();
  };

  const handleDelete = async (id) => { if (!confirm('Yakin ingin menghapus kategori ini?')) return; await fetch(`/api/categories/${id}`, { method: 'DELETE' }); fetchData(); };
  const icons = ['🍔', '☕', '🍿', '🍰', '🍕', '🥤', '🍜', '🥗', '🍽️', '🍦'];

  return (
    <>
      <div className="flex items-center justify-between mb-6 animate__animated animate__fadeIn">
        <div><h1 className="text-2xl lg:text-3xl font-bold text-text-primary">Kategori</h1><p className="text-text-secondary text-sm mt-1">Kelola kategori menu</p></div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-light text-white rounded-xl text-sm font-medium shadow-lg shadow-primary/30"><HiPlus size={18} /> Tambah</button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cats.map((c, i) => (
          <div key={c.id} className="bg-white rounded-2xl border border-border p-5 hover:shadow-lg transition-all animate__animated animate__fadeInUp" style={{ animationDelay: `${i * 50}ms` }}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3"><span className="text-3xl">{c.icon}</span><div><h3 className="font-semibold text-text-primary">{c.name}</h3><p className="text-xs text-text-muted line-clamp-1">{c.description}</p></div></div>
              <div className="flex gap-1"><button onClick={() => openEdit(c)} className="p-2 rounded-lg hover:bg-blue-50 text-blue-500"><HiOutlinePencil size={16} /></button><button onClick={() => handleDelete(c.id)} className="p-2 rounded-lg hover:bg-red-50 text-red-500"><HiOutlineTrash size={16} /></button></div>
            </div>
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
              <span className="text-xs text-text-muted">Urutan: {c.sort_order}</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${c.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{c.is_active ? 'Aktif' : 'Nonaktif'}</span>
            </div>
          </div>
        ))}
      </div>
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? '✏️ Edit Kategori' : '➕ Tambah Kategori'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="block text-sm font-medium text-text-secondary mb-1">Nama *</label><input type="text" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required className="w-full px-4 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" /></div>
          <div><label className="block text-sm font-medium text-text-secondary mb-1">Deskripsi</label><input type="text" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className="w-full px-4 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" /></div>
          <div><label className="block text-sm font-medium text-text-secondary mb-1">Icon</label><div className="flex flex-wrap gap-2">{icons.map(ic => <button key={ic} type="button" onClick={() => setForm(p => ({ ...p, icon: ic }))} className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center border-2 transition-all ${form.icon === ic ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'}`}>{ic}</button>)}</div></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-text-secondary mb-1">Urutan</label><input type="number" value={form.sort_order} onChange={e => setForm(p => ({ ...p, sort_order: Number(e.target.value) }))} className="w-full px-4 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" /></div>
            <div className="flex items-end gap-3 pb-1"><label className="text-sm font-medium text-text-secondary">Aktif:</label><button type="button" onClick={() => setForm(p => ({ ...p, is_active: p.is_active ? 0 : 1 }))} className={`relative w-12 h-6 rounded-full transition-colors ${form.is_active ? 'bg-success' : 'bg-gray-300'}`}><div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${form.is_active ? 'translate-x-6' : 'translate-x-0.5'}`} /></button></div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-border"><button type="button" onClick={() => setShowModal(false)} className="px-6 py-2.5 bg-surface rounded-xl text-sm font-medium text-text-secondary">Batal</button><button type="submit" className="px-6 py-2.5 bg-gradient-to-r from-primary to-primary-light text-white rounded-xl text-sm font-medium shadow-lg shadow-primary/30">{editing ? 'Simpan' : 'Tambah'}</button></div>
        </form>
      </Modal>
    </>
  );
}

export default function CategoriesPage() { return <DashboardLayout><CategoriesContent /></DashboardLayout>; }
