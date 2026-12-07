import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { adminCategories } from '@/lib/admin-data';
import Icon from '@/components/admin/Icon';
import { ActionForm, ConfirmButton, SubmitButton, Switch } from '@/components/admin/ui';
import { deleteCategory, moveCategory, saveCategory } from '../../actions';
import type { Category } from '@/lib/types';

export const metadata = { title: 'Kategori' };

function Fields({ c }: { c?: Category }) {
  return (
    <>
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className="adm-two">
        <div className="adm-field">
          <label>Nama kategori <span style={{ color: 'var(--red)' }}>*</span></label>
          <input name="title" className="adm-input" defaultValue={c?.title} required maxLength={160} placeholder="Mis. Plafon PVC Mozart" />
        </div>
        <div className="adm-field">
          <label>Nama di menu</label>
          <input name="nav_label" className="adm-input" defaultValue={c?.navLabel} maxLength={80} placeholder="Mis. Plafon PVC" />
          <span className="adm-help">Versi pendek untuk menu & tab. Kosongkan = sama dengan nama kategori.</span>
        </div>
      </div>
      <div className="adm-field">
        <label>Keterangan singkat</label>
        <textarea name="note" className="adm-textarea" rows={2} defaultValue={c?.note} maxLength={1000} placeholder="Mis. Tebal 8 mm, 100+ motif." />
      </div>
      <div className="adm-two">
        <div className="adm-field">
          <label>Tautan tambahan <small className="adm-muted">(opsional)</small></label>
          <input name="more_url" className="adm-input" defaultValue={c?.moreUrl} maxLength={255} placeholder="/plafon-pvc" />
        </div>
        <div className="adm-field">
          <label>Tulisan tautan</label>
          <input name="more_label" className="adm-input" defaultValue={c?.moreLabel} maxLength={120} placeholder="Kalkulator & detail plafon →" />
        </div>
      </div>
      <Switch name="is_active" defaultChecked={c ? c.isActive : true} label="Tampilkan kategori ini di website" />
    </>
  );
}

export default async function CategoriesPage() {
  await requireUser();
  const cats = await adminCategories();
  return (
    <>
      <div className="adm-ph">
        <div><h1>Kategori</h1><p>Kelompok produk yang tampil sebagai menu dan tab katalog. Urutan di sini = urutan di website.</p></div>
      </div>

      <div className="adm-grid adm-grid-main" style={{ alignItems: 'start' }}>
        <div className="adm-list">
          {cats.map((c, i) => (
            <details key={c.id} className="adm-card" style={{ overflow: 'hidden' }}>
              <summary className="adm-li-head" style={{ padding: '14px 16px', listStyle: 'none' }}>
                <span className="adm-li-num">{i + 1}</span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <b style={{ display: 'block' }}>{c.title}</b>
                  <span className="adm-small adm-muted">{c.productCount} produk · menu: {c.navLabel}{c.isActive ? '' : ' · disembunyikan'}</span>
                </span>
                <Link href={`/admin/produk?kategori=${c.id}`} className="adm-btn adm-btn-ghost adm-btn-sm adm-hide-sm">Lihat produk</Link>
                <span className="adm-btn adm-btn-ghost adm-btn-sm"><Icon name="edit" size={16} />Ubah</span>
              </summary>
              <div className="adm-li-body" style={{ paddingTop: 16 }}>
                <ActionForm action={saveCategory} className="adm-form">
                  <Fields c={c} />
                  <div className="adm-row" style={{ flexWrap: 'wrap' }}><SubmitButton>Simpan kategori</SubmitButton></div>
                </ActionForm>
                <hr className="adm-hr" />
                <div className="adm-row" style={{ flexWrap: 'wrap', justifyContent: 'space-between' }}>
                  <div className="adm-row" style={{ gap: 6 }}>
                    <form action={moveCategory}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="dir" value="up" /><button className="adm-btn adm-btn-ghost adm-btn-sm" disabled={i === 0}><Icon name="up" size={16} />Naikkan</button></form>
                    <form action={moveCategory}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="dir" value="down" /><button className="adm-btn adm-btn-ghost adm-btn-sm" disabled={i === cats.length - 1}><Icon name="down" size={16} />Turunkan</button></form>
                  </div>
                  <ConfirmButton action={deleteCategory} fields={{ id: c.id }} label="Hapus kategori" title="Hapus kategori?"
                    message={c.productCount ? <>Kategori ini masih berisi <b>{c.productCount} produk</b>. Pindahkan atau hapus produknya dulu.</> : <>Kategori <b>{c.title}</b> akan dihapus.</>} />
                </div>
                <span className="adm-help">Kode kategori (untuk alamat /produk?kategori=…): <b>{c.slug}</b></span>
              </div>
            </details>
          ))}
        </div>

        <section className="adm-card adm-card-pad" style={{ position: 'sticky', top: 84 }}>
          <h2 style={{ fontSize: 17, fontWeight: 800, marginBottom: 14 }}>Tambah kategori baru</h2>
          <ActionForm action={saveCategory} className="adm-form" resetOnSuccess>
            <Fields />
            <SubmitButton>Tambah kategori</SubmitButton>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
