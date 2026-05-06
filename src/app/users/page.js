'use client';
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import Modal from '@/components/Modal';
import { HiPlus, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';

function UsersContent() {
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ username: '', password: '', full_name: '', role: 'kasir', is_active: 1 });

  const fetchData = () => fetch('/api/users').then(r => r.json()).then(d => setUsers(d.data || []));
  useEffect(() => { fetchData(); }, []);

  const openAdd = () => { setEditing(null); setForm({ username: '', password: '', full_name: '', role: 'kasir', is_active: 1 }); setShowModal(true); };
  const openEdit = (u) => { setEditing(u); setForm({ username: u.username, password: '', full_name: u.full_name, role: u.role, is_active: u.is_active }); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = editing ? `/api/users/${editing.id}` : '/api/users';
    const body = { ...form }; if (editing && !body.password) delete body.password;
    const res = await fetch(url, { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (res.ok) { setShowModal(false); fetchData(); } else { const d = await res.json(); alert(d.error); }
  };

  const handleDelete = async (id) => { if (!confirm('Yakin ingin menghapus user ini?')) return; const res = await fetch(`/api/users/${id}`, { method: 'DELETE' }); if (!res.ok) { const d = await res.json(); alert(d.error); } fetchData(); };
  const roleColors = { kasir: 'bg-blue-100 text-blue-800', admin: 'bg-purple-100 text-purple-800', developer: 'bg-orange-100 text-orange-800', dapur: 'bg-amber-100 text-amber-800' };

  return (
    <>
      <div className="flex items-center justify-between mb-6 animate__animated animate__fadeIn">
        <div><h1 className="text-2xl lg:text-3xl font-bold text-text-primary">Pengguna</h1><p className="text-text-secondary text-sm mt-1">Kelola akun pengguna sistem</p></div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-light text-white rounded-xl text-sm font-medium shadow-lg shadow-primary/30"><HiPlus size={18} /> Tambah User</button>
      </div>
      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface"><tr><th className="text-left py-3 px-4 text-text-secondary font-medium">Username</th><th className="text-left py-3 px-4 text-text-secondary font-medium">Nama</th><th className="text-left py-3 px-4 text-text-secondary font-medium">Role</th><th className="text-left py-3 px-4 text-text-secondary font-medium">Status</th><th className="text-left py-3 px-4 text-text-secondary font-medium">Aksi</th></tr></thead>
            <tbody>{users.map(u => (
              <tr key={u.id} className="border-t border-border/50 hover:bg-surface/50">
                <td className="py-3 px-4 font-mono text-sm">{u.username}</td>
                <td className="py-3 px-4 font-medium">{u.full_name}</td>
                <td className="py-3 px-4"><span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${roleColors[u.role]}`}>{u.role}</span></td>
                <td className="py-3 px-4"><span className={`px-2.5 py-1 rounded-full text-xs font-medium ${u.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{u.is_active ? 'Aktif' : 'Nonaktif'}</span></td>
                <td className="py-3 px-4"><div className="flex gap-1"><button onClick={() => openEdit(u)} className="p-2 rounded-lg hover:bg-blue-50 text-blue-500"><HiOutlinePencil size={16} /></button><button onClick={() => handleDelete(u.id)} className="p-2 rounded-lg hover:bg-red-50 text-red-500"><HiOutlineTrash size={16} /></button></div></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? '✏️ Edit User' : '➕ Tambah User'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="block text-sm font-medium text-text-secondary mb-1">Username *</label><input type="text" value={form.username} onChange={e => setForm(p => ({ ...p, username: e.target.value }))} required className="w-full px-4 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" /></div>
          <div><label className="block text-sm font-medium text-text-secondary mb-1">Password {editing ? '(kosongkan jika tidak diubah)' : '*'}</label><input type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required={!editing} className="w-full px-4 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" /></div>
          <div><label className="block text-sm font-medium text-text-secondary mb-1">Nama Lengkap *</label><input type="text" value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))} required className="w-full px-4 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" /></div>
          <div><label className="block text-sm font-medium text-text-secondary mb-1">Role *</label><select value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))} className="w-full px-4 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"><option value="kasir">Kasir</option><option value="dapur">Dapur</option><option value="admin">Admin</option><option value="developer">Developer</option></select></div>
          <div className="flex items-center gap-3"><label className="text-sm font-medium text-text-secondary">Aktif:</label><button type="button" onClick={() => setForm(p => ({ ...p, is_active: p.is_active ? 0 : 1 }))} className={`relative w-12 h-6 rounded-full transition-colors ${form.is_active ? 'bg-success' : 'bg-gray-300'}`}><div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${form.is_active ? 'translate-x-6' : 'translate-x-0.5'}`} /></button></div>
          <div className="flex justify-end gap-3 pt-4 border-t border-border"><button type="button" onClick={() => setShowModal(false)} className="px-6 py-2.5 bg-surface rounded-xl text-sm font-medium text-text-secondary">Batal</button><button type="submit" className="px-6 py-2.5 bg-gradient-to-r from-primary to-primary-light text-white rounded-xl text-sm font-medium shadow-lg shadow-primary/30">{editing ? 'Simpan' : 'Tambah'}</button></div>
        </form>
      </Modal>
    </>
  );
}

export default function UsersPage() { return <DashboardLayout><UsersContent /></DashboardLayout>; }
