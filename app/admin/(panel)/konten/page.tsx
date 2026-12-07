import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { rows } from '@/lib/db';
import { SECTIONS } from '@/lib/content';
import Icon from '@/components/admin/Icon';
import { fmtAgo } from '@/lib/admin-format';

export const metadata = { title: 'Konten Website' };

const TONES = ['t-green', 't-blue', 't-amber', 't-violet'];

export default async function KontenIndex() {
  await requireUser();
  const saved = await rows<{ k: string; updated_at: Date }>('SELECT k, updated_at FROM settings');
  const when = new Map(saved.map((x) => [x.k, x.updated_at]));
  return (
    <>
      <div className="adm-ph">
        <div><h1>Konten Website</h1><p>Pilih bagian yang ingin diubah. Semua teks, gambar, nomor WhatsApp dan tautan di website bisa diganti dari sini — tanpa coding.</p></div>
      </div>
      <div className="adm-grid adm-grid-2">
        {SECTIONS.map((s, i) => (
          <Link key={s.key} href={`/admin/konten/${s.key}`} className="adm-card adm-card-pad" style={{ textDecoration: 'none', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
            <span className={'adm-stat-icon ' + TONES[i % TONES.length]} style={{ margin: 0, flex: '0 0 48px', width: 48, height: 48 }}><Icon name={s.icon} size={24} /></span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <b style={{ display: 'block', fontSize: 17 }}>{s.title}</b>
              <span className="adm-muted" style={{ display: 'block', fontSize: 14.5, margin: '4px 0 8px' }}>{s.description}</span>
              <span className="adm-small adm-muted">{when.has(s.key) ? `Terakhir diubah ${fmtAgo(when.get(s.key)!)}` : 'Masih memakai isi awal'}</span>
            </span>
            <Icon name="chevron" size={20} className="adm-muted" />
          </Link>
        ))}
        <Link href="/admin/produk" className="adm-card adm-card-pad" style={{ textDecoration: 'none', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
          <span className="adm-stat-icon t-gray" style={{ margin: 0, flex: '0 0 48px', width: 48, height: 48 }}><Icon name="box" size={24} /></span>
          <span style={{ flex: 1 }}>
            <b style={{ display: 'block', fontSize: 17 }}>Produk & Kategori</b>
            <span className="adm-muted" style={{ display: 'block', fontSize: 14.5, marginTop: 4 }}>Katalog produk, foto, spesifikasi dan halaman detail produk dikelola di menu Produk.</span>
          </span>
          <Icon name="chevron" size={20} className="adm-muted" />
        </Link>
      </div>
    </>
  );
}
