import 'server-only';
import { rows } from './db';
import { mapCategory, mapProduct } from './data';
import type { Category, Product } from './types';

/** Data dashboard: semua kategori & produk (termasuk yang disembunyikan), tanpa cache. */
export async function adminCategories(): Promise<(Category & { productCount: number })[]> {
  const r = await rows<Parameters<typeof mapCategory>[0] & { n: number }>(
    'SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) n FROM categories c ORDER BY c.sort, c.id',
  );
  return r.map((x) => ({ ...mapCategory(x), productCount: Number(x.n) }));
}

export async function adminProduct(id: number): Promise<Product | null> {
  const r = await rows<Parameters<typeof mapProduct>[0]>('SELECT * FROM products WHERE id = ?', [id]);
  return r[0] ? mapProduct(r[0]) : null;
}

export async function adminVariants(): Promise<Record<number, string[]>> {
  const r = await rows<{ category_id: number; variant: string }>("SELECT DISTINCT category_id, variant FROM products WHERE variant IS NOT NULL AND variant <> '' ORDER BY variant");
  const out: Record<number, string[]> = {};
  for (const x of r) (out[x.category_id] ||= []).push(x.variant);
  return out;
}
