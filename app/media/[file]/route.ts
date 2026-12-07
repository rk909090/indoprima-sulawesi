import { one } from '@/lib/db';

/** Menyajikan gambar yang diunggah lewat dashboard (disimpan di MySQL agar tidak hilang saat deploy ulang). */
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const id = parseInt(file, 10);
  if (!Number.isFinite(id) || id <= 0) return new Response('Not found', { status: 404 });
  const m = await one<{ mime: string; data: Buffer; size: number }>('SELECT mime, data, size FROM media WHERE id = ?', [id]).catch(() => null);
  if (!m) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(m.data), {
    headers: {
      'Content-Type': m.mime,
      'Content-Length': String(m.data.length),
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
