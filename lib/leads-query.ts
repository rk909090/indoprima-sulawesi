import { witaDayStart } from './admin-format';
import { LEAD_STATUSES } from './types';

export type LeadFilter = { status?: string; periode?: string; q?: string };

/** Klausa WHERE untuk daftar & ekspor leads (dipakai bersama agar hasilnya sama). */
export function leadWhere(f: LeadFilter) {
  const where: string[] = [];
  const params: unknown[] = [];
  if (f.status && LEAD_STATUSES.some((s) => s.value === f.status)) { where.push('status = ?'); params.push(f.status); }
  const days = f.periode === 'hari' ? 0 : f.periode === '7' ? 6 : f.periode === '30' ? 29 : null;
  if (days !== null) { where.push('created_at >= ?'); params.push(witaDayStart(days)); }
  const q = (f.q || '').trim().slice(0, 80);
  if (q) {
    const like = '%' + q.replace(/[%_\\]/g, (m) => '\\' + m) + '%';
    const digits = q.replace(/\D/g, '');
    where.push('(name LIKE ? OR product LIKE ? OR message LIKE ? OR location LIKE ?' + (digits.length >= 4 ? ' OR phone LIKE ?' : '') + ')');
    params.push(like, like, like, like);
    if (digits.length >= 4) params.push('%' + digits.replace(/^0/, '') + '%');
  }
  return { sql: where.length ? 'WHERE ' + where.join(' AND ') : '', params };
}
