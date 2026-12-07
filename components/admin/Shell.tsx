'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Icon from './Icon';
import { logout } from '@/app/admin/actions';

type NavItem = { href: string; label: string; icon: string; exact?: boolean; adminOnly?: boolean };
const GROUPS: { label: string; items: NavItem[] }[] = [
  { label: 'Utama', items: [
    { href: '/admin', label: 'Ringkasan', icon: 'dashboard', exact: true },
    { href: '/admin/leads', label: 'Leads (Calon Pembeli)', icon: 'leads' },
  ] },
  { label: 'Katalog', items: [
    { href: '/admin/produk', label: 'Produk', icon: 'box' },
    { href: '/admin/kategori', label: 'Kategori', icon: 'tag' },
  ] },
  { label: 'Website', items: [
    { href: '/admin/konten', label: 'Konten Website', icon: 'file' },
    { href: '/admin/media', label: 'Galeri Gambar', icon: 'image' },
  ] },
  { label: 'Pengaturan', items: [
    { href: '/admin/pengguna', label: 'Pengguna', icon: 'users', adminOnly: true },
    { href: '/admin/akun', label: 'Akun Saya', icon: 'user' },
  ] },
];

export default function Shell({ user, newLeads, children }: { user: { name: string; email: string; role: string }; newLeads: number; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const isOn = (it: NavItem) => (it.exact ? path === it.href : path === it.href || path.startsWith(it.href + '/'));
  const current = GROUPS.flatMap((g) => g.items).find(isOn);
  const initials = user.name.split(/\s+/).map((x) => x[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className={'adm-shell' + (open ? ' open' : '')}>
      <aside className="adm-side" aria-label="Navigasi dashboard">
        <Link href="/admin" className="adm-logo">
          <span className="adm-logo-mark">IP</span>
          <span><b>INDOPRIMA</b><small>Dashboard Website</small></span>
        </Link>
        <nav className="adm-nav">
          {GROUPS.map((g) => (
            <div key={g.label} style={{ display: 'contents' }}>
              <div className="adm-nav-label">{g.label}</div>
              {g.items.filter((it) => !it.adminOnly || user.role === 'admin').map((it) => (
                <Link key={it.href} href={it.href} className={isOn(it) ? 'on' : ''} aria-current={isOn(it) ? 'page' : undefined}>
                  <Icon name={it.icon} />
                  {it.label}
                  {it.href === '/admin/leads' && newLeads > 0 && <span className="adm-count" title={`${newLeads} lead baru`}>{newLeads > 99 ? '99+' : newLeads}</span>}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="adm-side-foot">
          <a href="/" target="_blank" rel="noopener" className="adm-side-btn"><Icon name="external" size={18} />Lihat website</a>
          <Link href="/admin/akun" className="adm-me">
            <span className="adm-avatar">{initials || 'A'}</span>
            <span style={{ minWidth: 0 }}><b>{user.name}</b><small>{user.role === 'admin' ? 'Admin' : 'Staf'}</small></span>
          </Link>
          <form action={logout}>
            <button type="submit" className="adm-side-btn"><Icon name="logout" size={18} />Keluar</button>
          </form>
        </div>
      </aside>
      <div className="adm-scrim" onClick={() => setOpen(false)} />
      <div className="adm-main">
        <header className="adm-top">
          <button type="button" className="adm-burger" onClick={() => setOpen(true)} aria-label="Buka menu"><Icon name="menu" /></button>
          <span className="adm-top-title">{current?.label || 'Dashboard'}</span>
          <div className="adm-top-actions">
            {newLeads > 0 && (
              <Link href="/admin/leads?status=baru" className="adm-btn adm-btn-ghost adm-btn-sm"><span className="adm-badge t-blue">{newLeads} lead baru</span></Link>
            )}
          </div>
        </header>
        <main className="adm-content">{children}</main>
      </div>
    </div>
  );
}
