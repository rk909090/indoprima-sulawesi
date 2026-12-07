import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

// Semua crawler (mesin pencari & mesin jawaban AI) boleh merayapi situs, kecuali dashboard & API.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
