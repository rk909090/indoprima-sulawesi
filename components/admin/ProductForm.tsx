'use client';

import { useActionState, useEffect, useState } from 'react';
import Link from 'next/link';
import Icon from './Icon';
import { ImageField } from './MediaPicker';
import { SubmitButton, toast, type ActionResult } from './ui';
import { saveProduct } from '@/app/admin/actions';
import type { Category, Product, Spec } from '@/lib/types';

type Props = { product?: Product; categories: Category[]; variants: Record<number, string[]>; defaultCategoryId?: number };
const SPEC_LABELS = ['Merek', 'Kode', 'Tebal', 'Ukuran', 'Panjang', 'Warna', 'Motif', 'Jenis', 'Tekstur', 'Bahan', 'Isi per dus', 'Keterangan'];

export default function ProductForm({ product, categories, variants, defaultCategoryId }: Props) {
  const [state, run] = useActionState<ActionResult, FormData>(saveProduct, null);
  const [name, setName] = useState(product?.name || '');
  const [subtitle, setSubtitle] = useState(product?.subtitle || '');
  const [categoryId, setCategoryId] = useState<number>(product?.categoryId || defaultCategoryId || categories[0]?.id || 0);
  const [image, setImage] = useState(product?.image || '');
  const [contain, setContain] = useState(product?.imageContain || false);
  const [badge, setBadge] = useState(product?.badge || '');
  const [specs, setSpecs] = useState<Spec[]>(product?.specs?.length ? product.specs : [{ label: 'Merek', value: '' }]);
  const [advanced, setAdvanced] = useState(false);

  useEffect(() => { if (state) toast(state.message, !state.ok); }, [state]);

  const cat = categories.find((c) => c.id === categoryId);
  const setSpec = (i: number, k: keyof Spec, v: string) => setSpecs((x) => x.map((s, j) => (j === i ? { ...s, [k]: v } : s)));
  const move = (i: number, d: number) => setSpecs((x) => { const y = [...x]; const j = i + d; if (j < 0 || j >= y.length) return y; [y[i], y[j]] = [y[j], y[i]]; return y; });

  return (
    <form action={run} className="adm-grid adm-grid-main" style={{ alignItems: 'start' }}>
      {product && <input type="hidden" name="id" value={product.id} />}
      <input type="hidden" name="specs" value={JSON.stringify(specs.filter((s) => s.label.trim() && s.value.trim()))} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <section className="adm-card adm-card-pad adm-form">
          <div className="adm-section-title">Informasi utama</div>
          <div className="adm-field">
            <label htmlFor="name">Nama produk <span style={{ color: 'var(--red)' }}>*</span></label>
            <input id="name" name="name" className="adm-input" value={name} onChange={(e) => setName(e.target.value)} required maxLength={160} placeholder="Mis. MOZ 8093R" />
            <span className="adm-help">Tulis nama/kode yang biasa dipakai pembeli, mis. “MOZ 8093R” atau “Spandek 0,30 mm”.</span>
          </div>
          <div className="adm-two">
            <div className="adm-field">
              <label htmlFor="category_id">Kategori <span style={{ color: 'var(--red)' }}>*</span></label>
              <select id="category_id" name="category_id" className="adm-select" value={categoryId} onChange={(e) => setCategoryId(Number(e.target.value))}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </div>
            <div className="adm-field">
              <label htmlFor="variant">Varian / jenis <small className="adm-muted">(opsional)</small></label>
              <input id="variant" name="variant" className="adm-input" defaultValue={product?.variant || ''} list="variants" maxLength={80} placeholder="Mis. Kayu, Polos, Marmer" />
              <datalist id="variants">{(variants[categoryId] || []).map((v) => <option key={v} value={v} />)}</datalist>
              <span className="adm-help">Dipakai untuk tab filter motif (mis. di halaman Plafon PVC).</span>
            </div>
          </div>
          <div className="adm-field">
            <label htmlFor="subtitle">Keterangan singkat</label>
            <input id="subtitle" name="subtitle" className="adm-input" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} maxLength={255} placeholder="Mis. Plafon PVC Mozart · Polos · Terlaris" />
            <span className="adm-help">Tampil di bawah nama produk pada kartu katalog.</span>
          </div>
          <div className="adm-two">
            <div className="adm-field">
              <label htmlFor="tag">Label kecil <small className="adm-muted">(opsional)</small></label>
              <input id="tag" name="tag" className="adm-input" defaultValue={product?.tag || ''} maxLength={80} placeholder="Mis. Terlaris, Putih doff" />
            </div>
            <div className="adm-field">
              <label htmlFor="badge">Pita di pojok gambar <small className="adm-muted">(opsional)</small></label>
              <input id="badge" name="badge" className="adm-input" value={badge} onChange={(e) => setBadge(e.target.value.toUpperCase())} list="badges" maxLength={30} placeholder="Mis. BARU" />
              <datalist id="badges"><option value="BARU" /><option value="TERLARIS" /><option value="PROMO" /><option value="STOK TERBATAS" /></datalist>
            </div>
          </div>
        </section>

        <section className="adm-card adm-card-pad adm-form">
          <div className="adm-section-title">Foto produk</div>
          <ImageField name="image" value={image} onChange={setImage} contain={contain} />
          <label className="adm-switch">
            <input type="checkbox" name="image_contain" checked={contain} onChange={(e) => setContain(e.target.checked)} />
            <i /><span>Tampilkan foto utuh (cocok untuk foto produk berlatar putih)</span>
          </label>
        </section>

        <section className="adm-card adm-card-pad adm-form">
          <div className="adm-section-title">Spesifikasi</div>
          <p className="adm-help" style={{ margin: 0 }}>Tampil sebagai tabel di halaman detail produk. Isi hanya yang pasti benar — baris kosong diabaikan.</p>
          <datalist id="spec-labels">{SPEC_LABELS.map((l) => <option key={l} value={l} />)}</datalist>
          <div className="adm-list">
            {specs.map((s, i) => (
              <div key={i} className="adm-row" style={{ alignItems: 'stretch', flexWrap: 'wrap' }}>
                <input className="adm-input" style={{ flex: '1 1 150px' }} value={s.label} onChange={(e) => setSpec(i, 'label', e.target.value)} list="spec-labels" placeholder="Nama, mis. Tebal" aria-label={`Nama spesifikasi ${i + 1}`} />
                <input className="adm-input" style={{ flex: '2 1 220px' }} value={s.value} onChange={(e) => setSpec(i, 'value', e.target.value)} placeholder="Isi, mis. 8 mm" aria-label={`Isi spesifikasi ${i + 1}`} />
                <div className="adm-li-tools">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Naikkan"><Icon name="up" size={16} /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === specs.length - 1} aria-label="Turunkan"><Icon name="down" size={16} /></button>
                  <button type="button" onClick={() => setSpecs((x) => x.filter((_, j) => j !== i))} aria-label="Hapus baris"><Icon name="trash" size={16} /></button>
                </div>
              </div>
            ))}
            <button type="button" className="adm-add" onClick={() => setSpecs((x) => [...x, { label: '', value: '' }])}><Icon name="plus" size={18} />Tambah baris spesifikasi</button>
          </div>
        </section>

        <section className="adm-card adm-card-pad adm-form">
          <div className="adm-section-title">Deskripsi</div>
          <div className="adm-field">
            <textarea name="description" className="adm-textarea" rows={6} defaultValue={product?.description || ''} maxLength={5000} placeholder="Ceritakan kegunaan, kelebihan, cara pemasangan, dll. (opsional)" aria-label="Deskripsi produk" />
            <span className="adm-help">Tulis apa adanya. Hindari janji harga atau klaim yang belum pasti.</span>
          </div>
        </section>

        <section className="adm-card adm-card-pad adm-form">
          <button type="button" className="adm-row" onClick={() => setAdvanced((x) => !x)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontWeight: 800, justifyContent: 'space-between', width: '100%' }}>
            <span>Pengaturan lanjutan</span><Icon name={advanced ? 'up' : 'down'} size={18} />
          </button>
          <div style={{ display: advanced ? 'flex' : 'none', flexDirection: 'column', gap: 8 }}>
            <label className="adm-label" htmlFor="slug">Alamat halaman produk</label>
            <div className="adm-row" style={{ gap: 0 }}>
              <span className="adm-input" style={{ width: 'auto', borderRadius: '12px 0 0 12px', background: '#F5F7FB', color: 'var(--muted)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>/produk/</span>
              <input id="slug" name="slug" className="adm-input" style={{ borderRadius: '0 12px 12px 0', borderLeft: 'none' }} defaultValue={product?.slug || ''} placeholder="dibuat otomatis dari nama" maxLength={150} />
            </div>
            <span className="adm-help">Biarkan kosong agar dibuat otomatis. Mengubah alamat produk yang sudah lama tayang bisa membuat link lama di Google tidak berfungsi.</span>
          </div>
        </section>
      </div>

      <aside style={{ position: 'sticky', top: 84, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <section className="adm-card adm-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <label className="adm-switch">
            <input type="checkbox" name="is_active" defaultChecked={product ? product.isActive : true} />
            <i /><span>Tampilkan di website</span>
          </label>
          <SubmitButton className="adm-btn adm-btn-primary">{product ? 'Simpan perubahan' : 'Tambah produk'}</SubmitButton>
          {product && (
            <a href={'/produk/' + product.slug} target="_blank" rel="noopener" className="adm-btn adm-btn-ghost"><Icon name="external" size={16} />Lihat di website</a>
          )}
          <Link href="/admin/produk" className="adm-btn adm-btn-ghost">Kembali</Link>
        </section>
        <section className="adm-card" style={{ overflow: 'hidden' }}>
          <div className="adm-card-head"><h2 style={{ fontSize: 15 }}>Pratinjau kartu</h2></div>
          <div style={{ padding: 18, background: '#F4F7FB' }}>
            <div style={{ background: '#fff', border: '1px solid #E3E8EF', borderRadius: 14, overflow: 'hidden', position: 'relative', maxWidth: 220, margin: '0 auto' }}>
              <div style={{ aspectRatio: '1/1', background: '#F1F3F7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8' }}>
                {image ? <img src={image} alt="" style={{ width: '100%', height: '100%', objectFit: contain ? 'contain' : 'cover', padding: contain ? 12 : 0, background: '#fff' }} /> : <Icon name="image" size={36} />}
              </div>
              {badge && <span style={{ position: 'absolute', top: 10, left: 10, background: '#F5A623', color: '#0B1A33', fontWeight: 800, fontSize: 12, padding: '4px 10px', borderRadius: 999 }}>{badge}</span>}
              <div style={{ padding: '10px 12px 12px', borderTop: '1px solid #EEF2F7', display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span style={{ fontWeight: 800, fontSize: 15, color: '#13294B' }}>{name || 'Nama produk'}</span>
                <span style={{ fontSize: 13, color: '#4A5566' }}>{subtitle || cat?.title || ''}</span>
                <span style={{ marginTop: 6, fontWeight: 700, fontSize: 14, color: '#0E7A3F' }}>Tanya harga →</span>
              </div>
            </div>
          </div>
        </section>
      </aside>
    </form>
  );
}
