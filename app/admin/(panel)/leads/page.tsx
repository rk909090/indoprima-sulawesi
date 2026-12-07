import Link from 'next/link';
import { one, rows } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import Icon from '@/components/admin/Icon';
import StatusSelect from '@/components/admin/StatusSelect';
import { fmtAgo, fmtDateTime, prettyPhone, replyWa, statusMeta } from '@/lib/admin-format';
import { leadWhere } from '@/lib/leads-query';
import { LEAD_STATUSES, ctaLabel, type Lead } from '@/lib/types';

export const metadata = { title: 'Leads' };
const PER = 30;
type SP = Promise<{ status?: string; periode?: string; q?: string; hal?: string }>;

const PERIODS = [
  { v: '', l: 'Semua waktu' }, { v: 'hari', l: 'Hari ini' }, { v: '7', l: '7 hari' }, { v: '30', l: '30 hari' },
];

export default async function LeadsPage({ searchParams }: { searchParams: SP }) {
  await requireUser();
  const sp = await searchParams;
  const status = sp.status || '';
  const periode = sp.periode || '';
  const q = (sp.q || '').trim();
  const page = Math.max(1, parseInt(sp.hal || '1', 10) || 1);

  const base = leadWhere({ periode, q });
  const filtered = leadWhere({ status, periode, q });
  const [counts, totalRow, list] = await Promise.all([
    rows<{ status: string; n: number }>(`SELECT status, COUNT(*) n FROM leads ${base.sql} GROUP BY status`, base.params),
    one<{ n: number }>(`SELECT COUNT(*) n FROM leads ${filtered.sql}`, filtered.params),
    rows<Lead>(`SELECT * FROM leads ${filtered.sql} ORDER BY id DESC LIMIT ? OFFSET ?`, [...filtered.params, PER, (page - 1) * PER]),
  ]);
  const cmap = new Map(counts.map((x) => [x.status, Number(x.n)]));
  const all = counts.reduce((a, x) => a + Number(x.n), 0);
  const total = Number(totalRow?.n || 0);
  const pages = Math.max(1, Math.ceil(total / PER));

  const link = (over: Record<string, string>) => {
    const p = new URLSearchParams();
    const v = { status, periode, q, ...over };
    for (const [k, val] of Object.entries(v)) if (val) p.set(k, val);
    const s = p.toString();
    return '/admin/leads' + (s ? '?' + s : '');
  };
  const exportQs = new URLSearchParams(Object.entries({ status, periode, q }).filter(([, v]) => v)).toString();

  return (
    <>
      <div className="adm-ph">
        <div>
          <h1>Leads (Calon Pembeli)</h1>
          <p>Semua orang yang menekan tombol WhatsApp di website dan mengisi form. Balas lewat tombol hijau, lalu ubah statusnya agar tim tahu progresnya.</p>
        </div>
        <div className="adm-ph-actions">
          <a href={'/api/admin/leads/export' + (exportQs ? '?' + exportQs : '')} className="adm-btn adm-btn-ghost"><Icon name="download" size={18} />Unduh Excel (CSV)</a>
        </div>
      </div>

      <section className="adm-card">
        <div className="adm-tabs">
          <Link href={link({ status: '', hal: '' })} className={'adm-tab' + (!status ? ' on' : '')}>Semua <span>{all}</span></Link>
          {LEAD_STATUSES.map((s) => (
            <Link key={s.value} href={link({ status: s.value, hal: '' })} className={'adm-tab' + (status === s.value ? ' on' : '')}>{s.label} <span>{cmap.get(s.value) || 0}</span></Link>
          ))}
        </div>
        <form className="adm-toolbar" action="/admin/leads">
          {status && <input type="hidden" name="status" value={status} />}
          <div className="adm-search"><Icon name="search" size={18} /><input name="q" defaultValue={q} placeholder="Cari nama, nomor WA, produk, lokasi…" /></div>
          <select name="periode" defaultValue={periode} className="adm-select" style={{ width: 'auto', minHeight: 44 }} aria-label="Periode">
            {PERIODS.map((p) => <option key={p.v} value={p.v}>{p.l}</option>)}
          </select>
          <button type="submit" className="adm-btn adm-btn-primary">Terapkan</button>
          {(q || periode) && <Link href={link({ q: '', periode: '', hal: '' })} className="adm-btn adm-btn-ghost">Reset</Link>}
        </form>

        {list.length === 0 ? (
          <div className="adm-empty">
            <span className="adm-empty-icon"><Icon name="inbox" size={28} /></span>
            <h3>{all === 0 && !q && !periode ? 'Belum ada lead' : 'Tidak ada lead yang cocok'}</h3>
            <p>{all === 0 && !q && !periode ? 'Lead akan muncul otomatis saat pengunjung menekan tombol WhatsApp di website.' : 'Coba ubah filter atau kata pencarian.'}</p>
          </div>
        ) : (
          <>
            <div className="adm-table-wrap adm-hide-sm">
              <table className="adm-table">
                <thead><tr><th>Waktu</th><th>Calon pembeli</th><th>Kebutuhan</th><th>Dari tombol</th><th>Status</th><th className="num">Aksi</th></tr></thead>
                <tbody>
                  {list.map((l) => (
                    <tr key={l.id}>
                      <td><span className="adm-strong" style={{ display: 'block' }}>{fmtAgo(l.created_at)}</span><span className="adm-small adm-muted">{fmtDateTime(l.created_at)}</span></td>
                      <td>
                        <Link href={`/admin/leads/${l.id}`} className="adm-strong" style={{ textDecoration: 'none' }}>{l.name}</Link>
                        <span className="adm-small adm-muted" style={{ display: 'block' }}>{prettyPhone(l.phone)}{l.location ? ' · ' + l.location : ''}</span>
                      </td>
                      <td style={{ maxWidth: 320 }}>
                        {l.product && <span className="adm-strong" style={{ display: 'block' }}>{l.product}</span>}
                        <span className="adm-small adm-muted" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{l.message || '—'}</span>
                      </td>
                      <td className="adm-small">{ctaLabel(l.cta)}</td>
                      <td><StatusSelect id={l.id} value={l.status} /></td>
                      <td className="num">
                        <div className="adm-actions">
                          <a href={replyWa(l.phone, l.name, l.product)} target="_blank" rel="noopener" className="adm-btn adm-btn-green adm-btn-sm" title="Balas via WhatsApp"><Icon name="wa" size={16} />Balas</a>
                          <Link href={`/admin/leads/${l.id}`} className="adm-btn adm-btn-ghost adm-btn-sm">Detail</Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="adm-lead-list">
              {list.map((l) => {
                const st = statusMeta(l.status);
                return (
                  <div key={l.id} className="adm-lead-item">
                    <div className="adm-row" style={{ justifyContent: 'space-between' }}>
                      <Link href={`/admin/leads/${l.id}`} className="adm-strong" style={{ textDecoration: 'none', fontSize: 16 }}>{l.name}</Link>
                      <span className={'adm-badge t-' + st.tone}>{st.label}</span>
                    </div>
                    <span className="adm-small adm-muted">{prettyPhone(l.phone)}{l.location ? ' · ' + l.location : ''} · {fmtAgo(l.created_at)}</span>
                    {l.product && <span className="adm-strong adm-small">{l.product}</span>}
                    {l.message && <span className="adm-small adm-muted">{l.message.slice(0, 140)}</span>}
                    <div className="adm-row" style={{ gap: 8 }}>
                      <a href={replyWa(l.phone, l.name, l.product)} target="_blank" rel="noopener" className="adm-btn adm-btn-green adm-btn-sm" style={{ flex: 1 }}><Icon name="wa" size={16} />Balas WA</a>
                      <Link href={`/admin/leads/${l.id}`} className="adm-btn adm-btn-ghost adm-btn-sm" style={{ flex: 1 }}>Detail & status</Link>
                    </div>
                  </div>
                );
              })}
            </div>
            {pages > 1 && (
              <div className="adm-toolbar" style={{ borderTop: '1px solid var(--line2)', borderBottom: 'none', justifyContent: 'space-between' }}>
                <span className="adm-small adm-muted">Halaman {page} dari {pages} · {total} lead</span>
                <div className="adm-row" style={{ gap: 8 }}>
                  {page > 1 && <Link href={link({ hal: String(page - 1) })} className="adm-btn adm-btn-ghost adm-btn-sm">← Sebelumnya</Link>}
                  {page < pages && <Link href={link({ hal: String(page + 1) })} className="adm-btn adm-btn-ghost adm-btn-sm">Berikutnya →</Link>}
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
