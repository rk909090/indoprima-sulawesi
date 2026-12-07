import { slugify } from './seed';

export const MEDIA_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif' };

/** URL publik gambar unggahan: /media/{id}-{nama}.{ext} — hanya angka id yang dipakai untuk mengambil data. */
export function mediaUrl(id: number, filename: string, mime: string) {
  const base = slugify(filename.replace(/\.[a-z0-9]+$/i, '')) || 'gambar';
  return `/media/${id}-${base.slice(0, 60)}.${MEDIA_TYPES[mime] || 'img'}`;
}
