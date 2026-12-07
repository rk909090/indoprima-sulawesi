'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { track } from '@/lib/track';
import { waUrl } from '@/lib/wa';
import './lead-capture.css';

/**
 * Semua tombol/link WhatsApp (wa.me) di situs publik dicegat di sini:
 * muncul form singkat → data disimpan ke database (menu Leads di dashboard) → baru diteruskan ke WhatsApp.
 * Pesan WhatsApp dari tombol (pre-teks) otomatis terisi di form; nama/nomor/lokasi diingat di perangkat pengunjung.
 * Tanpa JavaScript, link tetap berfungsi seperti biasa (langsung ke WhatsApp).
 */

type Open = { number: string; text: string; cta: string; product: string; category: string };
type Profile = { name: string; phone: string; location: string };

const PROFILE_KEY = 'ip_lead_profile';
const ATTR_KEY = 'ip_attr';

function parseWa(href: string): { number: string; text: string } | null {
  try {
    const u = new URL(href);
    if (u.hostname === 'wa.me') return { number: u.pathname.replace(/\D/g, ''), text: u.searchParams.get('text') || '' };
    if (u.hostname === 'api.whatsapp.com' || u.hostname === 'web.whatsapp.com') return { number: (u.searchParams.get('phone') || '').replace(/\D/g, ''), text: u.searchParams.get('text') || '' };
  } catch {}
  return null;
}

/** Normalisasi nomor Indonesia: 0812… / +62812… / 812… → 62812… ; null bila tidak valid. */
function normalizePhone(raw: string): string | null {
  let d = raw.replace(/\D/g, '');
  if (d.startsWith('0')) d = '62' + d.slice(1);
  else if (d.startsWith('8')) d = '62' + d;
  if (!/^62\d{8,13}$/.test(d)) return null;
  return d;
}

function readJson<T>(storage: Storage, key: string): T | null {
  try { return JSON.parse(storage.getItem(key) || 'null'); } catch { return null; }
}

export default function LeadCapture({ areas }: { areas: string[] }) {
  const [open, setOpen] = useState<Open | null>(null);
  const [form, setForm] = useState<Profile & { message: string; website: string }>({ name: '', phone: '', location: '', message: '', website: '' });
  const [errors, setErrors] = useState<Partial<Record<'name' | 'phone', string>>>({});
  const [sending, setSending] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const uid = useId();

  // Simpan sumber kunjungan pertama (UTM & referrer) untuk dicatat di lead.
  useEffect(() => {
    try {
      if (!sessionStorage.getItem(ATTR_KEY)) {
        const p = new URLSearchParams(location.search);
        sessionStorage.setItem(ATTR_KEY, JSON.stringify({
          utm_source: p.get('utm_source') || '', utm_medium: p.get('utm_medium') || '', utm_campaign: p.get('utm_campaign') || '',
          referrer: document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer : '',
        }));
      }
    } catch {}
  }, []);

  const show = useCallback((o: Open) => {
    const prof = readJson<Profile>(localStorage, PROFILE_KEY);
    setForm({ name: prof?.name || '', phone: prof?.phone || '', location: prof?.location || '', message: o.text, website: '' });
    setErrors({});
    setSending(false);
    lastFocus.current = document.activeElement as HTMLElement | null;
    setOpen(o);
    track('lead_form_open', { cta_location: o.cta, product_name: o.product, product_category: o.category });
  }, []);

  // Cegat klik link WhatsApp di seluruh halaman.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || a.dataset.noLeadForm !== undefined) return;
      const wa = parseWa(a.href);
      if (!wa) return;
      e.preventDefault();
      e.stopPropagation();
      show({ ...wa, cta: a.dataset.cta || '', product: a.dataset.product || '', category: a.dataset.category || '' });
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, [show]);

  const close = useCallback(() => {
    setOpen(null);
    lastFocus.current?.focus?.();
  }, []);

  // Esc untuk menutup, kunci scroll, fokus ke kolom pertama yang kosong.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    const t = setTimeout(() => {
      const el = dialogRef.current?.querySelector<HTMLInputElement>('input[data-autofocus="1"]') || dialogRef.current?.querySelector<HTMLElement>('button[type="submit"]');
      el?.focus();
    }, 50);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); clearTimeout(t); };
  }, [open, close]);

  if (!open) return null;

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (k === 'name' || k === 'phone') setErrors((x) => ({ ...x, [k]: undefined }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!open || sending) return;
    const name = form.name.trim();
    const phone = normalizePhone(form.phone);
    const errs: typeof errors = {};
    if (name.length < 2) errs.name = 'Mohon isi nama Anda.';
    if (!phone) errs.phone = 'Nomor WhatsApp belum benar. Contoh: 0812 3456 7890';
    if (errs.name || errs.phone) { setErrors(errs); return; }

    setSending(true);
    const location_ = form.location.trim();
    const message = form.message.trim();
    const attr = readJson<Record<string, string>>(sessionStorage, ATTR_KEY) || {};
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify({ name, phone: form.phone.trim(), location: location_ })); } catch {}

    // Simpan dulu ke database (maks. 6 detik); apa pun hasilnya, pengunjung tetap diteruskan ke WhatsApp.
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name, phone, location: location_, message, product: open.product, category: open.category, cta: open.cta,
          page_url: window.location.href, website: form.website, ...attr,
        }),
        signal: ctrl.signal,
        keepalive: true,
      });
    } catch {}
    clearTimeout(timer);

    track('whatsapp_click', { cta_location: open.cta, product_name: open.product, product_category: open.category });
    const text = [message, '', 'Nama: ' + name, location_ ? 'Lokasi: ' + location_ : ''].filter((x, i) => x || i === 1).join('\n').trim();
    window.location.href = waUrl(open.number, text);
    setTimeout(() => { setSending(false); setOpen(null); }, 1500);
  }

  return (
    <div className="lc-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div ref={dialogRef} className="lc-dialog" role="dialog" aria-modal="true" aria-labelledby={uid + '-t'}>
        <button type="button" className="lc-close" onClick={close} aria-label="Tutup">×</button>
        <div className="lc-head">
          <span className="lc-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20l1.2-5.4A8.4 8.4 0 1 1 21 11.5z" /></svg>
          </span>
          <div>
            <h2 id={uid + '-t'} className="lc-title">Lanjut chat via WhatsApp</h2>
            <p className="lc-sub">Isi sebentar agar admin bisa langsung membantu Anda.</p>
          </div>
        </div>
        {open.product && (
          <div className="lc-chip"><span>Produk</span><b>{open.product}</b>{open.category && <em>{open.category}</em>}</div>
        )}
        <form onSubmit={submit} noValidate className="lc-form">
          <label className="lc-field">
            <span>Nama Anda <i>*</i></span>
            <input data-autofocus={form.name ? '0' : '1'} value={form.name} onChange={set('name')} autoComplete="name" placeholder="Mis. Andi" maxLength={120} aria-invalid={!!errors.name} />
            {errors.name && <small className="lc-err">{errors.name}</small>}
          </label>
          <label className="lc-field">
            <span>Nomor WhatsApp <i>*</i></span>
            <input data-autofocus={form.name && !form.phone ? '1' : '0'} value={form.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" placeholder="0812 3456 7890" maxLength={20} aria-invalid={!!errors.phone} />
            {errors.phone && <small className="lc-err">{errors.phone}</small>}
          </label>
          <label className="lc-field">
            <span>Lokasi proyek <small>(boleh dikosongkan)</small></span>
            <input value={form.location} onChange={set('location')} list={uid + '-areas'} placeholder="Mis. Bulukumba" maxLength={120} />
            <datalist id={uid + '-areas'}>{areas.map((a) => <option key={a} value={a} />)}</datalist>
          </label>
          <label className="lc-field">
            <span>Pesan</span>
            <textarea value={form.message} onChange={set('message')} rows={3} maxLength={2000} />
          </label>
          <input className="lc-hp" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} aria-hidden="true" name="website" />
          <button type="submit" className="lc-submit" disabled={sending}>
            {sending ? 'Membuka WhatsApp…' : 'Lanjut ke WhatsApp'}
            {!sending && <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>}
          </button>
          <p className="lc-note">Data hanya dipakai admin Indoprima untuk membalas pertanyaan Anda.</p>
        </form>
      </div>
    </div>
  );
}
