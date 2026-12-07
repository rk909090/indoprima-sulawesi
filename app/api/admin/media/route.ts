import { NextResponse } from 'next/server';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { exec, rows } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { MEDIA_TYPES as TYPES, mediaUrl } from '@/lib/media';


const MAX = 6 * 1024 * 1024;
/** Daftar gambar: unggahan (database) + gambar bawaan situs (/public/img). */
export async function GET() {
  if (!(await getUser())) return NextResponse.json({ error: 'Belum login' }, { status: 401 });
  const up = await rows<{ id: number; filename: string; mime: string; size: number; width: number | null; height: number | null; created_at: Date }>(
    'SELECT id, filename, mime, size, width, height, created_at FROM media ORDER BY id DESC LIMIT 500',
  );
  let library: { url: string; filename: string }[] = [];
  try {
    const dir = path.join(process.cwd(), 'public', 'img');
    library = (await readdir(dir)).filter((f) => /\.(jpe?g|png|webp|gif|avif)$/i.test(f)).sort().map((f) => ({ url: '/img/' + f, filename: f }));
  } catch {}
  return NextResponse.json({
    uploaded: up.map((m) => ({ id: m.id, url: mediaUrl(m.id, m.filename, m.mime), filename: m.filename, size: m.size, width: m.width, height: m.height, created_at: m.created_at })),
    library,
  });
}

/** Unggah gambar (sudah diperkecil di browser). */
export async function POST(req: Request) {
  if (!(await getUser())) return NextResponse.json({ error: 'Belum login' }, { status: 401 });
  const fd = await req.formData();
  const file = fd.get('file');
  if (!(file instanceof File)) return NextResponse.json({ error: 'File tidak ditemukan' }, { status: 400 });
  if (!TYPES[file.type]) return NextResponse.json({ error: 'Format harus JPG, PNG, WEBP atau GIF' }, { status: 415 });
  if (file.size > MAX) return NextResponse.json({ error: 'Ukuran gambar maksimal 6 MB' }, { status: 413 });
  const buf = Buffer.from(await file.arrayBuffer());
  const width = Number(fd.get('width')) || null;
  const height = Number(fd.get('height')) || null;
  const name = (String(fd.get('name') || file.name || 'gambar')).slice(0, 190);
  const r = await exec('INSERT INTO media (filename, mime, size, width, height, data) VALUES (?,?,?,?,?,?)', [name, file.type, buf.length, width, height, buf]);
  return NextResponse.json({ id: r.insertId, url: mediaUrl(r.insertId, name, file.type) });
}
