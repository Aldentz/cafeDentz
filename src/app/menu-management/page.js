'use client';
import { useState, useEffect, useRef } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import Modal from '@/components/Modal';
import { HiPlus, HiOutlinePencil, HiOutlineTrash, HiOutlinePhotograph } from 'react-icons/hi';

function formatRupiah(n) { return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n); }

function MenuManagementContent() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', price: '', category_id: '', is_available: 1, image: '' });
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const fetchData = () => { fetch('/api/menu').then(r => r.json()).then(d => setItems(d.data || [])); fetch('/api/categories').then(r => r.json()).then(d => setCategories(d.data || [])); };
  useEffect(() => { fetchData(); }, []);

  const openAdd = () => { setEditing(null); setForm({ name: '', description: '', price: '', category_id: categories[0]?.id || '', is_available: 1, image: '' }); setShowModal(true); };
  const openEdit = (item) => { setEditing(item); setForm({ name: item.name, description: item.description || '', price: item.price, category_id: item.category_id, is_available: item.is_available, image: item.image || '' }); setShowModal(true); };

  const handleUpload = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    setUploading(true);
    const formData = new FormData(); formData.append('file', file);
    try { const res = await fetch('/api/upload', { method: 'POST', body: formData }); const data = await res.json(); if (res.ok) setForm(prev => ({ ...prev, image: data.url })); } catch {}
    setUploading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = editing ? `/api/menu/${editing.id}` : '/api/menu';
    await fetch(url, { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, price: Number(form.price) }) });
    setShowModal(false); fetchData();
  };

  const handleDelete = async (id) => { 
    if (!confirm('Yakin ingin menghapus menu ini?')) return; 
    try {
      const res = await fetch(`/api/menu/${id}`, { method: 'DELETE' }); 
      if (!res.ok) {
        const d = await res.json();
        alert(d.error || 'Gagal menghapus menu');
      }
      fetchData(); 
    } catch (e) {
      alert('Terjadi kesalahan koneksi');
    }
  };

  return (
    <>
      <div className="flex items-center justify-between mb-6 animate__animated animate__fadeIn">
        <div><h1 className="text-2xl lg:text-3xl font-bold text-text-primary">Kelola Menu</h1><p className="text-text-secondary text-sm mt-1">Tambah, edit, dan hapus menu makanan & minuman</p></div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-light text-white rounded-xl text-sm font-medium shadow-lg shadow-primary/30"><HiPlus size={18} /> Tambah Menu</button>
      </div>
      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden animate__animated animate__fadeInUp">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface"><tr><th className="text-left py-3 px-4 text-text-secondary font-medium">Gambar</th><th className="text-left py-3 px-4 text-text-secondary font-medium">Nama</th><th className="text-left py-3 px-4 text-text-secondary font-medium">Kategori</th><th className="text-left py-3 px-4 text-text-secondary font-medium">Harga</th><th className="text-left py-3 px-4 text-text-secondary font-medium">Status</th><th className="text-left py-3 px-4 text-text-secondary font-medium">Aksi</th></tr></thead>
            <tbody>{items.map(item => (
              <tr key={item.id} className="border-t border-border/50 hover:bg-surface/50">
                <td className="py-3 px-4"><div className="w-12 h-12 rounded-xl bg-surface border border-border overflow-hidden flex items-center justify-center">{item.image ? <img src={item.image} alt="" className="w-full h-full object-cover" /> : <span className="text-xl opacity-50">🍽️</span>}</div></td>
                <td className="py-3 px-4"><p className="font-semibold">{item.name}</p><p className="text-xs text-text-muted line-clamp-1">{item.description}</p></td>
                <td className="py-3 px-4 text-text-secondary">{item.category_name}</td>
                <td className="py-3 px-4 font-semibold text-primary">{formatRupiah(item.price)}</td>
                <td className="py-3 px-4"><span className={`px-2.5 py-1 rounded-full text-xs font-medium ${item.is_available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{item.is_available ? 'Aktif' : 'Nonaktif'}</span></td>
                <td className="py-3 px-4"><div className="flex gap-1"><button onClick={() => openEdit(item)} className="p-2 rounded-lg hover:bg-blue-50 text-blue-500"><HiOutlinePencil size={16} /></button><button onClick={() => handleDelete(item.id)} className="p-2 rounded-lg hover:bg-red-50 text-red-500"><HiOutlineTrash size={16} /></button></div></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        {items.length === 0 && <div className="text-center py-12 text-text-muted">Belum ada menu</div>}
      </div>
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? '✏️ Edit Menu' : '➕ Tambah Menu'} size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="block text-sm font-medium text-text-secondary mb-1">Nama Menu *</label><input type="text" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required className="w-full px-4 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" /></div>
          <div><label className="block text-sm font-medium text-text-secondary mb-1">Deskripsi</label><textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={2} className="w-full px-4 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-text-secondary mb-1">Harga (Rp) *</label><input type="number" value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))} required className="w-full px-4 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" /></div>
            <div><label className="block text-sm font-medium text-text-secondary mb-1">Kategori *</label><select value={form.category_id} onChange={e => setForm(p => ({ ...p, category_id: e.target.value }))} required className="w-full px-4 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"><option value="">Pilih kategori</option>{categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}</select></div>
          </div>
          <div><label className="block text-sm font-medium text-text-secondary mb-1">Gambar</label><div className="flex items-center gap-3">{form.image && <img src={form.image} alt="" className="w-16 h-16 rounded-xl object-cover border border-border" />}<button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="flex items-center gap-2 px-4 py-2.5 bg-surface border border-border rounded-xl text-sm hover:bg-border transition-colors"><HiOutlinePhotograph size={16} /> {uploading ? 'Uploading...' : 'Upload Gambar'}</button><input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" /></div></div>
          <div className="flex items-center gap-3"><label className="text-sm font-medium text-text-secondary">Status:</label><button type="button" onClick={() => setForm(p => ({ ...p, is_available: p.is_available ? 0 : 1 }))} className={`relative w-12 h-6 rounded-full transition-colors ${form.is_available ? 'bg-success' : 'bg-gray-300'}`}><div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${form.is_available ? 'translate-x-6' : 'translate-x-0.5'}`} /></button><span className="text-sm text-text-secondary">{form.is_available ? 'Aktif' : 'Nonaktif'}</span></div>
          <div className="flex justify-end gap-3 pt-4 border-t border-border"><button type="button" onClick={() => setShowModal(false)} className="px-6 py-2.5 bg-surface rounded-xl text-sm font-medium text-text-secondary">Batal</button><button type="submit" className="px-6 py-2.5 bg-gradient-to-r from-primary to-primary-light text-white rounded-xl text-sm font-medium shadow-lg shadow-primary/30">{editing ? 'Simpan' : 'Tambah'}</button></div>
        </form>
      </Modal>
    </>
  );
}

export default function MenuManagementPage() { return <DashboardLayout><MenuManagementContent /></DashboardLayout>; }
