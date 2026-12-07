import { getCatalog, getContent } from '@/lib/data';
import { SITE_URL } from '@/lib/site';

/** Ringkasan situs untuk mesin jawaban AI — dibuat dari isi dashboard agar selalu sama dengan situs. */
export async function GET() {
  const [c, catalog] = await Promise.all([getContent(), getCatalog()]);
  const b = c.business;
  const lines = [
    `# ${b.name}`,
    '',
    `> ${b.description}`,
    '',
    `- Alamat: ${b.addressFull}, Indonesia`,
    `- Jam buka: ${b.hoursText}`,
    `- WhatsApp: ${b.phones.join(' / ')} (https://wa.me/${b.waNumber.replace(/\D/g, '')})`,
    `- Pengiriman: ${b.areaServed.join(', ')}`,
    `- Peta: ${b.mapsUrl}`,
    '',
    '## Halaman',
    '',
    `- [Beranda](${SITE_URL}/): katalog produk per kategori, layanan, inspirasi proyek dan lokasi toko`,
    `- [Plafon PVC](${SITE_URL}/plafon-pvc): keunggulan plafon PVC, kalkulator kebutuhan batang & lis, katalog motif, ornamen fitting lampu, dan FAQ`,
    `- [Semua Produk](${SITE_URL}/produk): katalog lengkap dengan halaman detail tiap produk`,
    '',
    '## Kategori produk',
    '',
    ...catalog.map((x) => `- [${x.title}](${SITE_URL}/produk?kategori=${x.slug}): ${x.note} (${x.products.length} produk)`),
    '',
    '## Layanan',
    '',
    ...c.home.services.map((s) => `- ${s.title}: ${s.text}`),
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
