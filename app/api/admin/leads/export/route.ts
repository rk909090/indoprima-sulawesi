import { getUser } from '@/lib/auth';
import { rows } from '@/lib/db';
import { leadWhere } from '@/lib/leads-query';
import { fmtDateTime, prettyPhone, statusMeta } from '@/lib/admin-format';
import { ctaLabel, type Lead } from '@/lib/types';

/** Unduh leads sebagai CSV (bisa dibuka di Excel / Google Sheets). Mengikuti filter yang sedang dipakai. */
export async function GET(req: Request) {
  if (!(await getUser())) return new Response('Belum login', { status: 401 });
  const sp = new URL(req.url).searchParams;
  const { sql, params } = leadWhere({ status: sp.get('status') || '', periode: sp.get('periode') || '', q: sp.get('q') || '' });
  const list = await rows<Lead>(`SELECT * FROM leads ${sql} ORDER BY id DESC LIMIT 20000`, params);
  const head = ['Tanggal (WITA)', 'Nama', 'WhatsApp', 'Lokasi', 'Produk', 'Kategori', 'Pesan', 'Sumber tombol', 'Status', 'Catatan', 'Halaman', 'UTM source', 'UTM medium', 'UTM campaign', 'Referrer'];
  const esc = (v: unknown) => {
    const t = String(v ?? '').replace(/\r?\n/g, ' ');
    return /[",;]/.test(t) || /^[=+\-@]/.test(t) ? '"' + (/^[=+\-@]/.test(t) ? "'" : '') + t.replace(/"/g, '""') + '"' : t;
  };
  const lines = [head, ...list.map((l) => [
    fmtDateTime(l.created_at), l.name, prettyPhone(l.phone), l.location, l.product, l.category, l.message, ctaLabel(l.cta), statusMeta(l.status).label,
    l.notes, l.page_url, l.utm_source, l.utm_medium, l.utm_campaign, l.referrer,
  ])].map((r) => r.map(esc).join(','));
  const name = `leads-indoprima-${new Date().toISOString().slice(0, 10)}.csv`;
  return new Response('﻿' + lines.join('\r\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${name}"`, 'Cache-Control': 'no-store' },
  });
}
