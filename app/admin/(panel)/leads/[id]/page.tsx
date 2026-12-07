import Link from 'next/link';
import { notFound } from 'next/navigation';
import { one } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import Icon from '@/components/admin/Icon';
import { ActionForm, ConfirmButton, SubmitButton } from '@/components/admin/ui';
import { deleteLead, saveLeadNotes } from '../../../actions';
import { fmtDateTime, prettyPhone, replyWa, statusMeta } from '@/lib/admin-format';
import { LEAD_STATUSES, ctaLabel, type Lead } from '@/lib/types';

export const metadata = { title: 'Detail lead' };

export default async function LeadDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const l = await one<Lead>('SELECT * FROM leads WHERE id = ?', [Number(id) || 0]);
  if (!l) notFound();
  const st = statusMeta(l.status);
  let pagePath = l.page_url || '';
  try { if (l.page_url) pagePath = new URL(l.page_url).pathname; } catch {}

  return (
    <>
      <Link href="/admin/leads" className="adm-back"><Icon name="back" size={16} />Kembali ke daftar leads</Link>
      <div className="adm-ph">
        <div>
          <h1>{l.name}</h1>
          <p>{prettyPhone(l.phone)}{l.location ? ' · ' + l.location : ''} · masuk {fmtDateTime(l.created_at)} WITA</p>
        </div>
        <div className="adm-ph-actions">
          <a href={replyWa(l.phone, l.name, l.product)} target="_blank" rel="noopener" className="adm-btn adm-btn-green"><Icon name="wa" size={18} />Balas via WhatsApp</a>
          <a href={`tel:+${l.phone}`} className="adm-btn adm-btn-ghost"><Icon name="phone" size={18} />Telepon</a>
        </div>
      </div>

      <div className="adm-grid adm-grid-main">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <section className="adm-card">
            <div className="adm-card-head"><h2>Pesan dari calon pembeli</h2><span className={'adm-badge t-' + st.tone}>{st.label}</span></div>
            <div className="adm-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {l.product && (
                <div className="adm-callout info"><Icon name="box" /><div><b>{l.product}</b>{l.category ? <div className="adm-small">{l.category}</div> : null}</div></div>
              )}
              <p style={{ margin: 0, whiteSpace: 'pre-line', fontSize: 16, lineHeight: 1.65 }}>{l.message || <span className="adm-muted">(tanpa pesan)</span>}</p>
            </div>
          </section>

          <section className="adm-card adm-card-pad">
            <h2 style={{ fontSize: 17, fontWeight: 800, marginBottom: 14 }}>Status & catatan tim</h2>
            <ActionForm action={saveLeadNotes} className="adm-form">
              <input type="hidden" name="id" value={l.id} />
              <div className="adm-field">
                <label>Status</label>
                <div className="adm-days">
                  {LEAD_STATUSES.map((s) => (
                    <label key={s.value} className="adm-day"><input type="radio" name="status" value={s.value} defaultChecked={l.status === s.value} /><span>{s.label}</span></label>
                  ))}
                </div>
              </div>
              <div className="adm-field">
                <label htmlFor="notes">Catatan</label>
                <textarea id="notes" name="notes" className="adm-textarea" defaultValue={l.notes || ''} placeholder="Mis. sudah kirim penawaran 120 batang MOZ 8093R, follow up Senin." rows={5} />
                <span className="adm-help">Hanya terlihat oleh tim di dashboard.</span>
              </div>
              <div><SubmitButton>Simpan</SubmitButton></div>
            </ActionForm>
          </section>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <section className="adm-card adm-card-pad">
            <h2 style={{ fontSize: 17, fontWeight: 800, marginBottom: 14 }}>Info lead</h2>
            <dl className="adm-kv">
              <dt>Nama</dt><dd>{l.name}</dd>
              <dt>WhatsApp</dt><dd>{prettyPhone(l.phone)}</dd>
              <dt>Lokasi</dt><dd>{l.location || '—'}</dd>
              <dt>Dari tombol</dt><dd>{ctaLabel(l.cta)}</dd>
              <dt>Halaman</dt><dd>{l.page_url ? <a href={l.page_url} target="_blank" rel="noopener">{pagePath}</a> : '—'}</dd>
              <dt>Sumber kunjungan</dt><dd>{l.utm_source ? `${l.utm_source}${l.utm_medium ? ' / ' + l.utm_medium : ''}${l.utm_campaign ? ' / ' + l.utm_campaign : ''}` : l.referrer ? l.referrer : 'Langsung / tidak diketahui'}</dd>
              <dt>Masuk</dt><dd>{fmtDateTime(l.created_at)}</dd>
              <dt>Diubah</dt><dd>{fmtDateTime(l.updated_at)}</dd>
            </dl>
          </section>
          <section className="adm-card adm-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 style={{ fontSize: 15, fontWeight: 800 }}>Hapus lead</h2>
            <p className="adm-help" style={{ margin: 0 }}>Gunakan hanya untuk data uji coba atau spam.</p>
            <div><ConfirmButton action={deleteLead} fields={{ id: l.id }} label="Hapus lead ini" title="Hapus lead?" message={<>Data <b>{l.name}</b> akan dihapus permanen dan tidak bisa dikembalikan.</>} /></div>
          </section>
        </div>
      </div>
    </>
  );
}
