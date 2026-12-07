import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';
import ProductCard from '@/components/site/ProductCard';
import JsonLd from '@/components/JsonLd';
import { getCatalog, getContent, getProductBySlug } from '@/lib/data';
import { BUSINESS_ID } from '@/lib/schema';
import { SITE_URL, abs } from '@/lib/site';
import { hargaText, waUrl } from '@/lib/wa';

type Params = Promise<{ slug: string }>;

function describe(name: string, subtitle: string, catTitle: string, store: string, city: string) {
  const base = subtitle ? `${name} — ${subtitle}.` : `${name} (${catTitle}).`;
  return `${base} Tersedia di ${store}, ${city}. Tanya harga, stok & ongkos kirim langsung via WhatsApp.`;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const [p, c] = await Promise.all([getProductBySlug(slug), getContent()]);
  if (!p) return { title: 'Produk tidak ditemukan', robots: { index: false } };
  const title = `${p.name} — ${p.category.title} | ${c.business.name}`;
  const description = describe(p.name, p.subtitle, p.category.title, c.business.name, c.business.locality);
  const url = `/produk/${p.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', locale: 'id_ID', url, siteName: c.business.name, title, description, images: p.image ? [{ url: p.image, alt: p.name }] : undefined },
    twitter: { card: 'summary_large_image', title, description, images: p.image ? [p.image] : undefined },
  };
}

export default async function ProductDetail({ params }: { params: Params }) {
  const { slug } = await params;
  const [p, c, catalog] = await Promise.all([getProductBySlug(slug), getContent(), getCatalog()]);
  if (!p) notFound();
  const { business: b } = c;
  const cat = p.category;
  const siblings = catalog.find((x) => x.id === cat.id)?.products.filter((x) => x.id !== p.id) || [];
  const idx = catalog.find((x) => x.id === cat.id)?.products.findIndex((x) => x.id === p.id) ?? 0;
  // Produk terkait: produk sesudahnya dalam urutan katalog, berputar ke awal.
  const related = [...siblings.slice(idx), ...siblings.slice(0, idx)].slice(0, 8);
  const url = `${SITE_URL}/produk/${p.slug}`;
  const brand = p.specs.find((s) => s.label.toLowerCase() === 'merek')?.value;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product', '@id': `${url}#product`, name: p.name, url, category: cat.title,
        ...(p.image ? { image: abs(p.image) } : {}),
        description: p.description || describe(p.name, p.subtitle, cat.title, b.name, b.locality),
        ...(brand ? { brand: { '@type': 'Brand', name: brand } } : {}),
        ...(p.specs.length ? { additionalProperty: p.specs.map((s) => ({ '@type': 'PropertyValue', name: s.label, value: s.value })) } : {}),
        seller: { '@id': BUSINESS_ID },
      },
      {
        '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Produk', item: `${SITE_URL}/produk` },
          { '@type': 'ListItem', position: 3, name: cat.navLabel, item: `${SITE_URL}/produk?kategori=${cat.slug}` },
          { '@type': 'ListItem', position: 4, name: p.name, item: url },
        ],
      },
    ],
  };

  const check = <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0E7A3F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7" /></svg>;

  return (
    <div style={{ fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', system-ui, sans-serif", color: '#1B2430', background: '#F4F7FB', minHeight: '100%' }}>
      <JsonLd data={schema} />
      <SiteHeader content={c} catalog={catalog} activeSlug={cat.slug} />

      <main style={{ maxWidth: '1240px', margin: '0 auto', padding: '24px 24px 64px', display: 'flex', flexDirection: 'column', gap: '28px' }}>
        <nav aria-label="Breadcrumb" style={{ fontSize: '14px', color: '#4A5566', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          <Link href="/" style={{ color: '#4A5566' }}>Beranda</Link> /
          <Link href="/produk" style={{ color: '#4A5566' }}>Produk</Link> /
          <Link href={`/produk?kategori=${cat.slug}`} style={{ color: '#4A5566' }}>{cat.navLabel}</Link> /
          <span style={{ color: '#13294B', fontWeight: 600 }}>{p.name}</span>
        </nav>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', gap: '28px', alignItems: 'start' }}>
          <div style={{ position: 'relative', background: '#FFFFFF', borderRadius: '24px', overflow: 'hidden', border: '1px solid #E3E8EF', boxShadow: '0 10px 30px rgba(11,26,51,0.06)' }}>
            <img
              src={p.image || '/icon.svg'}
              alt={p.name + ' — ' + cat.title}
              style={{ width: '100%', aspectRatio: '1 / 1', display: 'block', background: '#FFFFFF', ...(p.imageContain ? { objectFit: 'contain', padding: '32px', boxSizing: 'border-box' } : { objectFit: 'cover' }) }}
            />
            {p.badge && <span style={{ position: 'absolute', top: '16px', left: '16px', background: '#F5A623', color: '#0B1A33', fontWeight: '800', fontSize: '13px', padding: '6px 12px', borderRadius: '999px' }}>{p.badge}</span>}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <Link href={`/produk?kategori=${cat.slug}`} style={{ background: '#E8EEF5', color: '#13294B', fontWeight: '700', fontSize: '13px', padding: '6px 12px', borderRadius: '999px', textDecoration: 'none' }}>{cat.title}</Link>
              {p.variant && <span style={{ background: '#FFF4DF', color: '#9A6200', fontWeight: '700', fontSize: '13px', padding: '6px 12px', borderRadius: '999px' }}>{p.variant}</span>}
              {p.tag && p.tag !== p.variant && <span style={{ background: '#E7F6EE', color: '#0E7A3F', fontWeight: '700', fontSize: '13px', padding: '6px 12px', borderRadius: '999px' }}>{p.tag}</span>}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <h1 style={{ margin: 0, fontSize: 'clamp(30px, 3.4vw, 44px)', lineHeight: 1.12, color: '#13294B', fontWeight: 800 }}>{p.name}</h1>
              {p.subtitle && <p style={{ margin: 0, fontSize: '18px', lineHeight: 1.5, color: '#4A5566' }}>{p.subtitle}</p>}
            </div>

            {p.specs.length > 0 && (
              <div style={{ background: '#FFFFFF', border: '1px solid #E3E8EF', borderRadius: '18px', overflow: 'hidden' }}>
                <div style={{ padding: '14px 18px', fontWeight: 800, color: '#13294B', borderBottom: '1px solid #EEF2F7' }}>Spesifikasi</div>
                <dl style={{ margin: 0 }}>
                  {p.specs.map((s, i) => (
                    <div key={i} style={{ display: 'grid', gridTemplateColumns: 'minmax(110px, 38%) 1fr', gap: '12px', padding: '12px 18px', borderTop: i ? '1px solid #EEF2F7' : 'none', fontSize: '15.5px' }}>
                      <dt style={{ color: '#6B7686' }}>{s.label}</dt>
                      <dd style={{ margin: 0, color: '#1B2430', fontWeight: 600 }}>{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {p.description && <p style={{ margin: 0, fontSize: '16.5px', lineHeight: 1.7, color: '#334155', whiteSpace: 'pre-line' }}>{p.description}</p>}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', background: '#FFFFFF', border: '1px solid #E3E8EF', borderRadius: '18px', padding: '18px' }}>
              <a href={waUrl(b.waNumber, hargaText(p.name + ' (' + cat.title + ')'))} data-cta="produk_detail" data-product={p.name} data-category={cat.title} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', background: 'linear-gradient(135deg,#15803D,#0E7A3F)', color: '#FFFFFF', textDecoration: 'none', fontWeight: '800', fontSize: '17px', padding: '16px 20px', borderRadius: '14px', boxShadow: '0 8px 20px rgba(14,122,63,0.25)' }}>
                <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20l1.2-5.4A8.4 8.4 0 1 1 21 11.5z" /></svg>
                Tanya Harga via WhatsApp
              </a>
              <a href={waUrl(b.waNumber, c.home.catalogAllWaText + ' ' + cat.title)} data-cta="produk_katalog" data-product={p.name} data-category={cat.title} style={{ textAlign: 'center', border: '2px solid #13294B', color: '#13294B', textDecoration: 'none', fontWeight: '700', fontSize: '15px', padding: '12px', borderRadius: '12px' }}>
                Minta katalog lengkap {cat.title}
              </a>
              {cat.moreUrl && <Link href={cat.moreUrl} style={{ textAlign: 'center', fontWeight: '700', fontSize: '15px', color: '#0E7A3F', padding: '4px' }}>{cat.moreLabel || 'Lihat detail →'}</Link>}
            </div>

            {c.home.services.length > 0 && (
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                {c.home.services.map((s, i) => (
                  <li key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', fontSize: '14.5px', color: '#4A5566' }}>{check}<span><b style={{ color: '#13294B' }}>{s.title}</b> — {s.text}</span></li>
                ))}
              </ul>
            )}

            <div style={{ fontSize: '14.5px', color: '#4A5566', lineHeight: 1.6, borderTop: '1px solid #E3E8EF', paddingTop: '14px' }}>
              <b style={{ color: '#13294B' }}>{b.name}</b> · {b.addressFull}<br />{b.hoursText} · <a href={b.mapsUrl} data-cta="produk_detail" style={{ color: '#0E7A3F', fontWeight: 700 }}>Petunjuk arah</a>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '12px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '8px' }}>
              <h2 style={{ margin: 0, fontSize: '24px', color: '#13294B' }}>Produk {cat.title} lainnya</h2>
              <Link href={`/produk?kategori=${cat.slug}`} style={{ fontWeight: '700', fontSize: '15px', color: '#0E7A3F' }}>Lihat semua →</Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: '14px' }}>
              {related.map((x) => <ProductCard key={x.id} p={x} categoryTitle={cat.title} waNumber={b.waNumber} cta="produk_detail" />)}
            </div>
          </section>
        )}
      </main>

      <SiteFooter content={c} />
    </div>
  );
}
