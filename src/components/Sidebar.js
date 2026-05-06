'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  HiOutlineHome, HiOutlineClipboardList,
  HiOutlineBookOpen, HiOutlineTag, HiOutlinePrinter,
  HiOutlineQrcode, HiOutlineViewGrid, HiOutlineUsers,
  HiOutlineCog, HiOutlineLogout, HiOutlineMenu, HiOutlineX,
  HiOutlineFire
} from 'react-icons/hi';

const menuItems = {
  kasir: [
    { href: '/orders', label: 'Pesanan', icon: HiOutlineClipboardList },
    { href: '/dashboard', label: 'Dashboard', icon: HiOutlineHome },
  ],
  admin: [
    { href: '/dashboard', label: 'Dashboard', icon: HiOutlineHome },
    { href: '/orders', label: 'Pesanan', icon: HiOutlineClipboardList },
    { href: '/menu-management', label: 'Kelola Menu', icon: HiOutlineBookOpen },
    { href: '/categories', label: 'Kategori', icon: HiOutlineTag },
    { href: '/tables', label: 'Meja', icon: HiOutlineViewGrid },
    { href: '/catalog', label: 'Cetak Katalog', icon: HiOutlinePrinter },
    { href: '/qr-codes', label: 'QR Code', icon: HiOutlineQrcode },
  ],
  developer: [
    { href: '/dashboard', label: 'Dashboard', icon: HiOutlineHome },
    { href: '/orders', label: 'Pesanan', icon: HiOutlineClipboardList },
    { href: '/kitchen', label: 'Dapur', icon: HiOutlineFire },
    { href: '/menu-management', label: 'Kelola Menu', icon: HiOutlineBookOpen },
    { href: '/categories', label: 'Kategori', icon: HiOutlineTag },
    { href: '/tables', label: 'Meja', icon: HiOutlineViewGrid },
    { href: '/catalog', label: 'Cetak Katalog', icon: HiOutlinePrinter },
    { href: '/qr-codes', label: 'QR Code', icon: HiOutlineQrcode },
    { href: '/users', label: 'Pengguna', icon: HiOutlineUsers },
    { href: '/settings', label: 'Pengaturan', icon: HiOutlineCog },
  ],
  dapur: [
    { href: '/kitchen', label: 'Dapur', icon: HiOutlineFire },
  ],
};

export default function Sidebar({ user }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const items = menuItems[user?.role] || [];

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Mobile Toggle */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-xl bg-sidebar-from text-white shadow-lg no-print"
      >
        {mobileOpen ? <HiOutlineX size={24} /> : <HiOutlineMenu size={24} />}
      </button>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/50 z-30" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full z-40 no-print
        bg-gradient-to-b from-sidebar-from to-sidebar-to
        transition-all duration-300 ease-in-out
        ${collapsed ? 'w-20' : 'w-64'}
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        flex flex-col shadow-2xl
      `}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-6 border-b border-white/10">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-lg shrink-0">
            ☕
          </div>
          {!collapsed && (
            <div className="animate__animated animate__fadeIn">
              <h1 className="text-white font-bold text-lg leading-tight">Cafe Dentz</h1>
              <p className="text-white/50 text-xs">Management System</p>
            </div>
          )}
        </div>

        {/* User Info */}
        {!collapsed && (
          <div className="px-5 py-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-accent to-accent-light flex items-center justify-center text-white font-semibold text-sm">
                {user?.full_name?.charAt(0) || 'U'}
              </div>
              <div>
                <p className="text-white text-sm font-medium">{user?.full_name || 'User'}</p>
                <p className="text-white/50 text-xs capitalize">{user?.role || 'unknown'}</p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          <ul className="space-y-1">
            {items.map((item, index) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
              const Icon = item.icon;
              return (
                <li key={item.href} style={{ animationDelay: `${index * 50}ms` }}
                    className="animate__animated animate__fadeInLeft">
                  <Link
                    href={item.href}
                    className={`
                      flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium
                      transition-all duration-200
                      ${isActive
                        ? 'bg-white/20 text-white shadow-lg shadow-primary/20'
                        : 'text-white/70 hover:text-white hover:bg-white/10'
                      }
                    `}
                  >
                    <Icon size={20} className="shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                    {isActive && !collapsed && (
                      <div className="ml-auto w-1.5 h-1.5 rounded-full bg-accent" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="px-3 py-4 border-t border-white/10">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex w-full items-center gap-3 px-4 py-2.5 text-white/50 hover:text-white text-sm rounded-xl hover:bg-white/10 transition-all mb-1"
          >
            <HiOutlineMenu size={20} className="shrink-0" />
            {!collapsed && <span>Collapse</span>}
          </button>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-2.5 text-red-300 hover:text-red-200 text-sm rounded-xl hover:bg-red-500/20 transition-all"
          >
            <HiOutlineLogout size={20} className="shrink-0" />
            {!collapsed && <span>Keluar</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
