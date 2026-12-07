import { NextResponse } from 'next/server';
import { exec } from '@/lib/db';
import { clientIp, rateLimit } from '@/lib/auth';

/** Menyimpan lead dari form WhatsApp di situs publik. */
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Format tidak valid' }, { status: 400 });
  }

  // Jebakan bot: kolom tersembunyi "website" harus kosong.
  if (str(body.website, 200)) return NextResponse.json({ ok: true });

  const name = str(body.name, 120);
  const phone = str(body.phone, 30).replace(/\D/g, '');
  if (name.length < 2 || !/^62\d{8,13}$/.test(phone)) {
    return NextResponse.json({ ok: false, error: 'Nama atau nomor WhatsApp belum benar' }, { status: 422 });
  }

  const ip = await clientIp();
  if (!rateLimit('lead:' + ip, 12, 10 * 60_000)) {
    return NextResponse.json({ ok: false, error: 'Terlalu banyak permintaan, coba lagi sebentar.' }, { status: 429 });
  }

  try {
    const r = await exec(
      `INSERT INTO leads (name, phone, location, message, product, category, cta, page_url, source, utm_source, utm_medium, utm_campaign, referrer, user_agent, ip)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        name, phone, str(body.location, 120) || null, str(body.message, 2000) || null, str(body.product, 200) || null,
        str(body.category, 160) || null, str(body.cta, 60) || null, str(body.page_url, 500) || null, 'whatsapp',
        str(body.utm_source, 120) || null, str(body.utm_medium, 120) || null, str(body.utm_campaign, 120) || null,
        str(body.referrer, 500) || null, (req.headers.get('user-agent') || '').slice(0, 300) || null, ip.slice(0, 64),
      ],
    );
    return NextResponse.json({ ok: true, id: r.insertId });
  } catch (e) {
    console.error('[leads] gagal menyimpan:', (e as Error).message);
    return NextResponse.json({ ok: false, error: 'Gagal menyimpan' }, { status: 500 });
  }
}
