import type { MetadataRoute } from 'next';
import { getCatalog } from '@/lib/data';
import { SITE_URL } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const catalog = await getCatalog();
  const lastModified = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/plafon-pvc`, lastModified, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/produk`, lastModified, changeFrequency: 'weekly', priority: 0.7 },
    ...catalog.map((c) => ({ url: `${SITE_URL}/produk?kategori=${c.slug}`, lastModified, changeFrequency: 'weekly' as const, priority: 0.6 })),
    ...catalog.flatMap((c) => c.products.map((p) => ({ url: `${SITE_URL}/produk/${p.slug}`, lastModified, changeFrequency: 'monthly' as const, priority: 0.5 }))),
  ];
}
