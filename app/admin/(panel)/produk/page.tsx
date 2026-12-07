import Link from 'next/link';
import { rows } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { adminCategories } from '@/lib/admin-data';
import { mapProduct } from '@/lib/data';
import Icon from '@/components/admin/Icon';
import { moveProduct, toggleProduct } from '../../actions';

export const metadata = { title: 'Produk' };
type SP = Promise<{ kategori?: string; q?: string }>;

export default async function ProductsPage({ searchParams }: { searchParams: SP }) {
  await requireUser();
  const { kategori, q: rawQ } = await searchParams;
  const q = (rawQ || '').trim().slice(0, 80);
  const catId = Number(kategori) || 0;
  const cats = await adminCategories();
  const where: string[] = [];
  const params: unknown[] = [];
  if (catId) { where.push('p.category_id = ?'); params.push(catId); }
  if (q) { const like = '%' + q.replace(/[%_\\]/g, (m) => '\\' + m) + '%'; where.push('(p.name LIKE ? OR p.subtitle LIKE ? OR p.variant LIKE ?)'); params.push(like, like, like); }
  const list = (await rows<Parameters<typeof mapProduct>[0]>(
    `SELECT p.* FROM products p JOIN categories c ON c.id = p.category_id ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY c.sort, c.id, p.sort, p.id`,
    params,
  )).map(mapProduct);
  const catName = new Map(cats.map((c) => [c.id, c.title]));
  const total = cats.reduce((a, c) => a + c.productCount, 0);
  const canSort = !!catId && !q;
  const href = (over: { kategori?: number | string; q?: string }) => {
    const p = new URLSearchParams();
    const k = over.kategori ?? catId;
    const qq = over.q ?? q;
    if (k) p.set('kategori', String(k));
    if (qq) p.set('q', qq);
    const s = p.toString();
    return '/admin/produk' + (s ? '?' + s : '');
  };

  return (
    <>
      <div className="adm-ph">
        <div><h1>Produk</h1><p>Produk yang tampil di katalog beranda, halaman produk dan halaman detail. Klik nama produk untuk mengubah.</p></div>
        <div className="adm-ph-actions"><Link href={'/admin/produk/baru' + (catId ? '?kategori=' + catId : '')} className="adm-btn adm-btn-primary"><Icon name="plus" size={18} />Tambah produk</Link></div>
      </div>

      <section className="adm-card">
        <div className="adm-tabs">
          <Link href={href({ kategori: '' })} className={'adm-tab' + (!catId ? ' on' : '')}>Semua <span>{total}</span></Link>
          {cats.map((c) => <Link key={c.id} href={href({ kategori: c.id })} className={'adm-tab' + (catId === c.id ? ' on' : '')}>{c.navLabel} <span>{c.productCount}</span></Link>)}
        </div>
        <form className="adm-toolbar" action="/admin/produk">
          {catId > 0 && <input type="hidden" name="kategori" value={catId} />}
          <div className="adm-search"><Icon name="search" size={18} /><input name="q" defaultValue={q} placeholder="Cari nama produk…" /></div>
          <button type="submit" className="adm-btn adm-btn-primary">Cari</button>
          {q && <Link href={href({ q: '' })} className="adm-btn adm-btn-ghost">Reset</Link>}
          {!canSort && list.length > 1 && <span className="adm-help" style={{ marginLeft: 'auto' }}>Pilih satu kategori untuk mengatur urutan tampil.</span>}
        </form>

        {list.length === 0 ? (
          <div className="adm-empty">
            <span className="adm-empty-icon"><Icon name="box" size={28} /></span>
            <h3>{q ? 'Produk tidak ditemukan' : 'Belum ada produk di sini'}</h3>
            <p>{q ? 'Coba kata lain.' : 'Tambahkan produk pertama Anda.'}</p>
            <Link href="/admin/produk/baru" className="adm-btn adm-btn-primary"><Icon name="plus" size={18} />Tambah produk</Link>
          </div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead><tr><th>Produk</th><th className="adm-hide-sm">Kategori</th><th>Tampil</th>{canSort && <th className="adm-hide-sm">Urutan</th>}<th className="num">Aksi</th></tr></thead>
              <tbody>
                {list.map((p, i) => (
                  <tr key={p.id} style={p.isActive ? undefined : { opacity: 0.6 }}>
                    <td>
                      <Link href={`/admin/produk/${p.id}`} className="adm-row" style={{ textDecoration: 'none' }}>
                        {p.image ? <img src={p.image} alt="" className={'adm-thumb' + (p.imageContain ? ' contain' : '')} loading="lazy" /> : <span className="adm-thumb" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8' }}><Icon name="image" size={18} /></span>}
                        <span style={{ minWidth: 0 }}>
                          <span className="adm-strong" style={{ display: 'block' }}>{p.name} {p.badge && <span className="adm-badge plain t-amber" style={{ marginLeft: 4 }}>{p.badge}</span>}</span>
                          <span className="adm-small adm-muted">{p.subtitle || '—'}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="adm-hide-sm adm-small">{catName.get(p.categoryId)}{p.variant ? <span className="adm-muted"> · {p.variant}</span> : null}</td>
                    <td>
                      <form action={toggleProduct}>
                        <input type="hidden" name="id" value={p.id} />
                        <button type="submit" className={'adm-badge ' + (p.isActive ? 't-green' : 't-gray')} style={{ border: 'none', cursor: 'pointer' }} title="Klik untuk mengubah">{p.isActive ? 'Tampil' : 'Disembunyikan'}</button>
                      </form>
                    </td>
                    {canSort && (
                      <td className="adm-hide-sm">
                        <div className="adm-li-tools">
                          <form action={moveProduct}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="dir" value="up" /><button type="submit" disabled={i === 0} aria-label="Naikkan"><Icon name="up" size={16} /></button></form>
                          <form action={moveProduct}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="dir" value="down" /><button type="submit" disabled={i === list.length - 1} aria-label="Turunkan"><Icon name="down" size={16} /></button></form>
                        </div>
                      </td>
                    )}
                    <td className="num">
                      <div className="adm-actions">
                        <a href={'/produk/' + p.slug} target="_blank" rel="noopener" className="adm-btn adm-btn-ghost adm-btn-icon" title="Lihat di website" aria-label="Lihat di website"><Icon name="eye" size={16} /></a>
                        <Link href={`/admin/produk/${p.id}`} className="adm-btn adm-btn-ghost adm-btn-sm"><Icon name="edit" size={16} />Ubah</Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
