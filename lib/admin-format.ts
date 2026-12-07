import { LEAD_STATUSES } from './types';

const TZ = 'Asia/Makassar'; // WITA

export function fmtDateTime(d: Date | string) {
  return new Intl.DateTimeFormat('id-ID', { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(d));
}
export function fmtDate(d: Date | string) {
  return new Intl.DateTimeFormat('id-ID', { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(d));
}

/** "baru saja", "5 menit lalu", "kemarin 14.20", lalu tanggal. */
export function fmtAgo(d: Date | string) {
  const t = new Date(d).getTime();
  const diff = (Date.now() - t) / 1000;
  if (diff < 60) return 'baru saja';
  if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
  if (diff < 7 * 86400) return `${Math.floor(diff / 86400)} hari lalu`;
  return fmtDate(d);
}

/** Awal hari (00.00 WITA) `daysAgo` hari yang lalu, sebagai Date UTC. */
export function witaDayStart(daysAgo = 0) {
  const now = new Date(Date.now() + 8 * 3600_000);
  const startWita = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - daysAgo * 86400_000;
  return new Date(startWita - 8 * 3600_000);
}

export const statusMeta = (s: string) => LEAD_STATUSES.find((x) => x.value === s) || LEAD_STATUSES[0];

/** 6281234… → 0812-3456-7890 (mudah dibaca). */
export function prettyPhone(p: string) {
  const d = p.replace(/\D/g, '');
  const local = d.startsWith('62') ? '0' + d.slice(2) : d;
  return local.replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3');
}

/** Link WA untuk admin membalas calon pembeli. */
export function replyWa(phone: string, name: string, product?: string | null) {
  const text = `Halo ${name}, terima kasih sudah menghubungi Indoprima${product ? ` soal ${product}` : ''}. `;
  return `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
}
