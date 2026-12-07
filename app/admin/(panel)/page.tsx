import Link from 'next/link';
import { one, rows } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import Icon from '@/components/admin/Icon';
import { fmtAgo, prettyPhone, statusMeta, witaDayStart } from '@/lib/admin-format';
import { ctaLabel, type Lead } from '@/lib/types';

export const metadata = { title: 'Ringkasan' };

export default async function Dashboard() {
  const user = await requireUser();
  const today = witaDayStart(0);
  const d7 = witaDayStart(6);
  const d14 = witaDayStart(13);
  const d30 = witaDayStart(29);

  const [counts, perDay, topProducts, topCta, latest, catalog] = await Promise.all([
    one<{ today: number; week: number; baru: number; total: number; deal: number }>(
      `SELECT SUM(created_at >= ?) today, SUM(created_at >= ?) week, SUM(status = 'baru') baru, COUNT(*) total, SUM(status = 'deal') deal FROM leads`,
      [today, d7],
    ),
    rows<{ d: string; n: number }>(
      `SELECT DATE_FORMAT(DATE_ADD(created_at, INTERVAL 8 HOUR), '%Y-%m-%d') d, COUNT(*) n FROM leads WHERE created_at >= ? GROUP BY d`,
      [d14],
    ),
    rows<{ label: string; n: number }>(
      `SELECT product label, COUNT(*) n FROM leads WHERE product IS NOT NULL AND product <> '' AND created_at >= ? GROUP BY product ORDER BY n DESC LIMIT 6`,
      [d30],
    ),
    rows<{ label: string; n: number }>(
      `SELECT COALESCE(cta, '') label, COUNT(*) n FROM leads WHERE created_at >= ? GROUP BY cta ORDER BY n DESC LIMIT 6`,
      [d30],
    ),
    rows<Lead>('SELECT * FROM leads ORDER BY id DESC LIMIT 6'),
    one<{ products: number; active: number; cats: number }>('SELECT (SELECT COUNT(*) FROM products) products, (SELECT COUNT(*) FROM products WHERE is_active = 1) active, (SELECT COUNT(*) FROM categories) cats'),
  ]);

  const map = new Map(perDay.map((x) => [x.d, Number(x.n)]));
  const days = Array.from({ length: 14 }, (_, i) => {
    const start = witaDayStart(13 - i);
    const wita = new Date(start.getTime() + 8 * 3600_000);
    const key = wita.toISOString().slice(0, 10);
    return { key, n: map.get(key) || 0, label: new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(wita) };
  });
  const maxDay = Math.max(1, ...days.map((d) => d.n));
  const c = { today: Number(counts?.today || 0), week: Number(counts?.week || 0), baru: Number(counts?.baru || 0), total: Number(counts?.total || 0), deal: Number(counts?.deal || 0) };
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Asia/Makassar' }).format(new Date()));
  const greet = hour < 11 ? 'Selamat pagi' : hour < 15 ? 'Selamat siang' : hour < 18 ? 'Selamat sore' : 'Selamat malam';
  const maxP = Math.max(1, ...topProducts.map((x) => Number(x.n)));
  const maxC = Math.max(1, ...topCta.map((x) => Number(x.n)));

  const stats = [
    { label: 'Lead hari ini', value: c.today, hint: 'Sejak pukul 00.00 WITA', icon: 'inbox', tone: 't-blue', href: '/admin/leads?periode=hari' },
    { label: 'Belum dihubungi', value: c.baru, hint: c.baru ? 'Segera balas via WhatsApp' : 'Semua sudah ditangani 👍', icon: 'clock', tone: c.baru ? 't-red' : 't-green', href: '/admin/leads?status=baru' },
    { label: 'Lead 7 hari terakhir', value: c.week, hint: `Total sepanjang waktu: ${c.total}`, icon: 'trend', tone: 't-violet', href: '/admin/leads?periode=7' },
    { label: 'Produk tampil', value: Number(catalog?.active || 0), hint: `${catalog?.products || 0} produk · ${catalog?.cats || 0} kategori`, icon: 'box', tone: 't-amber', href: '/admin/produk' },
  ];

  return (
    <>
      <div className="adm-ph">
        <div>
          <h1>{greet}, {user.name.split(' ')[0]}!</h1>
          <p>Ini ringkasan calon pembeli yang menghubungi lewat website, dan keadaan katalog Anda.</p>
        </div>
        <div className="adm-ph-actions">
          <Link href="/admin/produk/baru" className="adm-btn adm-btn-primary"><Icon name="plus" size={18} />Tambah produk</Link>
        </div>
      </div>

      <div className="adm-grid adm-grid-4" style={{ marginBottom: 18 }}>
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="adm-card adm-stat">
            <span className={'adm-stat-icon ' + s.tone}><Icon name={s.icon} size={22} /></span>
            <span className="adm-stat-label">{s.label}</span>
            <span className="adm-stat-value">{s.value}</span>
            <span className="adm-stat-hint">{s.hint}</span>
          </Link>
        ))}
      </div>

      <div className="adm-grid adm-grid-main" style={{ marginBottom: 18 }}>
        <section className="adm-card">
          <div className="adm-card-head"><h2>Lead 14 hari terakhir</h2><Link href="/admin/leads">Lihat semua →</Link></div>
          <div style={{ padding: '10px 22px 18px' }}>
            <div className="adm-bars" role="img" aria-label="Grafik jumlah lead per hari">
              {days.map((d) => (
                <div key={d.key} className="adm-bar" title={`${d.label}: ${d.n} lead`}>
                  <b>{d.n || ''}</b>
                  <i className={d.n ? '' : 'zero'} style={{ height: `${Math.max(4, (d.n / maxDay) * 120)}px` }} />
                  <span>{d.label.split(' ')[0]}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="adm-card">
          <div className="adm-card-head"><h2>Produk paling ditanya</h2><span className="adm-small adm-muted">30 hari</span></div>
          {topProducts.length ? (
            <div className="adm-rank">
              {topProducts.map((x) => (
                <div key={x.label} className="adm-rank-row">
                  <div><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{x.label}</span><b>{x.n}</b></div>
                  <em><i style={{ width: `${(Number(x.n) / maxP) * 100}%` }} /></em>
                </div>
              ))}
            </div>
          ) : <p className="adm-muted" style={{ padding: '18px 22px', margin: 0 }}>Belum ada data. Akan muncul setelah pengunjung menekan “Tanya harga”.</p>}
        </section>
      </div>

      <div className="adm-grid adm-grid-main">
        <section className="adm-card">
          <div className="adm-card-head"><h2>Lead terbaru</h2><Link href="/admin/leads">Kelola leads →</Link></div>
          {latest.length === 0 ? (
            <div className="adm-empty">
              <span className="adm-empty-icon"><Icon name="inbox" size={28} /></span>
              <h3>Belum ada lead</h3>
              <p>Setiap pengunjung yang menekan tombol WhatsApp di website akan mengisi form singkat dan otomatis tercatat di sini.</p>
            </div>
          ) : (
            <div>
              {latest.map((l) => {
                const st = statusMeta(l.status);
                return (
                  <Link key={l.id} href={`/admin/leads/${l.id}`} className="adm-lead-item" style={{ display: 'flex' }}>
                    <div className="adm-row" style={{ justifyContent: 'space-between' }}>
                      <span className="adm-row" style={{ gap: 10, minWidth: 0 }}>
                        <span className="adm-avatar" style={{ background: 'linear-gradient(135deg,#3B6FD8,#13294B)' }}>{l.name.slice(0, 1).toUpperCase()}</span>
                        <span style={{ minWidth: 0 }}>
                          <b className="adm-strong">{l.name}</b>
                          <span className="adm-small adm-muted" style={{ display: 'block' }}>{prettyPhone(l.phone)}{l.location ? ' · ' + l.location : ''}</span>
                        </span>
                      </span>
                      <span className={'adm-badge t-' + st.tone}>{st.label}</span>
                    </div>
                    <span className="adm-small adm-muted">{l.product ? <><b style={{ color: 'var(--ink2)' }}>{l.product}</b> · </> : null}{ctaLabel(l.cta)} · {fmtAgo(l.created_at)}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <section className="adm-card">
            <div className="adm-card-head"><h2>Tombol yang paling sering diklik</h2></div>
            {topCta.length ? (
              <div className="adm-rank">
                {topCta.map((x) => (
                  <div key={x.label} className="adm-rank-row">
                    <div><span>{ctaLabel(x.label || null)}</span><b>{x.n}</b></div>
                    <em><i style={{ width: `${(Number(x.n) / maxC) * 100}%`, background: 'linear-gradient(90deg,#3B6FD8,#13294B)' }} /></em>
                  </div>
                ))}
              </div>
            ) : <p className="adm-muted" style={{ padding: '18px 22px', margin: 0 }}>Belum ada data.</p>}
          </section>
          <section className="adm-card adm-card-pad">
            <h2 style={{ fontSize: 17, fontWeight: 800, marginBottom: 12 }}>Pintasan</h2>
            <div className="adm-quick">
              <Link href="/admin/konten/business"><span className="adm-stat-icon t-green" style={{ margin: 0 }}><Icon name="phone" /></span>Ganti nomor WA & jam buka</Link>
              <Link href="/admin/konten/home"><span className="adm-stat-icon t-blue" style={{ margin: 0 }}><Icon name="home" /></span>Ubah slider beranda</Link>
              <Link href="/admin/konten/plafon"><span className="adm-stat-icon t-amber" style={{ margin: 0 }}><Icon name="layers" /></span>Edit FAQ plafon</Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
