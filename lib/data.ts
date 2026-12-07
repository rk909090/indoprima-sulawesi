import 'server-only';
import { connection } from 'next/server';
import { dbConfigured, rows } from './db';
import { DEFAULT_CONTENT, mergeSection, type SectionKey, type SiteContent } from './content';
import { seedCatalog } from './seed';
import type { CatalogCategory, Category, Product, ProductWithCategory, Spec } from './types';

/**
 * Data untuk halaman publik. Disimpan sebentar di memori (TTL) agar tidak query tiap permintaan;
 * dashboard memanggil invalidateSiteCache() setelah menyimpan sehingga perubahan langsung tampil.
 * Bila database tidak bisa dihubungi, situs memakai isi bawaan (seed) agar tetap tampil.
 */
type Entry = { at: number; ttl: number; value: unknown };
const g = globalThis as typeof globalThis & { __ipCache?: Map<string, Entry> };
const store: Map<string, Entry> = (g.__ipCache ??= new Map<string, Entry>());
const TTL = 5 * 60_000;
const FALLBACK_TTL = 15_000;

async function cached<T>(key: string, load: () => Promise<T>, fallback: () => T): Promise<T> {
  const hit = store.get(key);
  if (hit && Date.now() - hit.at < hit.ttl) return hit.value as T;
  try {
    if (!dbConfigured()) throw new Error('DB belum dikonfigurasi');
    const value = await load();
    store.set(key, { at: Date.now(), ttl: TTL, value });
    return value;
  } catch (e) {
    console.error(`[data] ${key}: memakai data bawaan —`, (e as Error).message);
    const value = fallback();
    store.set(key, { at: Date.now(), ttl: FALLBACK_TTL, value });
    return value;
  }
}

export function invalidateSiteCache() {
  store.clear();
}

/* ---------- Konten ---------- */

export async function getContent(): Promise<SiteContent> {
  await connection();
  return cached(
    'content',
    async () => {
      const r = await rows<{ k: string; v: string }>('SELECT k, v FROM settings');
      const map = new Map(r.map((x) => [x.k, x.v]));
      const out = {} as Record<SectionKey, unknown>;
      for (const key of Object.keys(DEFAULT_CONTENT) as SectionKey[]) {
        let stored: unknown = null;
        try { stored = map.has(key) ? JSON.parse(map.get(key)!) : null; } catch { stored = null; }
        out[key] = mergeSection(key, stored);
      }
      return out as SiteContent;
    },
    () => DEFAULT_CONTENT,
  );
}

/* ---------- Katalog ---------- */

type CatRow = { id: number; slug: string; nav_label: string; title: string; note: string | null; more_url: string | null; more_label: string | null; sort: number; is_active: number };
type ProdRow = { id: number; category_id: number; slug: string; name: string; subtitle: string | null; variant: string | null; tag: string | null; badge: string | null; image: string | null; image_contain: number; description: string | null; specs: string | null; sort: number; is_active: number };

export function mapCategory(r: CatRow): Category {
  return { id: r.id, slug: r.slug, navLabel: r.nav_label, title: r.title, note: r.note || '', moreUrl: r.more_url || '', moreLabel: r.more_label || '', sort: r.sort, isActive: !!r.is_active };
}

export function parseSpecs(s: string | null): Spec[] {
  if (!s) return [];
  try {
    const v = JSON.parse(s);
    return Array.isArray(v) ? v.filter((x) => x && typeof x.label === 'string' && typeof x.value === 'string') : [];
  } catch {
    return [];
  }
}

export function mapProduct(r: ProdRow): Product {
  return {
    id: r.id, categoryId: r.category_id, slug: r.slug, name: r.name, subtitle: r.subtitle || '', variant: r.variant || '', tag: r.tag || '',
    badge: r.badge || '', image: r.image || '', imageContain: !!r.image_contain, description: r.description || '', specs: parseSpecs(r.specs),
    sort: r.sort, isActive: !!r.is_active,
  };
}

function seedFallback(): CatalogCategory[] {
  let pid = 0;
  return seedCatalog.map((c, i) => ({
    id: i + 1, slug: c.slug, navLabel: c.navLabel, title: c.title, note: c.note, moreUrl: c.moreUrl, moreLabel: c.moreLabel, sort: i + 1, isActive: true,
    products: c.products.map((p, j) => ({ ...p, id: ++pid, categoryId: i + 1, sort: j + 1, isActive: true })),
  }));
}

/** Kategori aktif beserta produk aktifnya, terurut. */
export async function getCatalog(): Promise<CatalogCategory[]> {
  await connection();
  return cached(
    'catalog',
    async () => {
      const cats = await rows<CatRow>('SELECT * FROM categories WHERE is_active = 1 ORDER BY sort, id');
      const prods = await rows<ProdRow>('SELECT * FROM products WHERE is_active = 1 ORDER BY sort, id');
      return cats.map((c) => ({ ...mapCategory(c), products: prods.filter((p) => p.category_id === c.id).map(mapProduct) }));
    },
    seedFallback,
  );
}

export async function getProductBySlug(slug: string): Promise<ProductWithCategory | null> {
  const catalog = await getCatalog();
  for (const c of catalog) {
    const p = c.products.find((x) => x.slug === slug);
    if (p) {
      const { products: _ignored, ...category } = c;
      void _ignored;
      return { ...p, category };
    }
  }
  return null;
}
