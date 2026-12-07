import type { Metadata } from 'next';
import Link from 'next/link';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';
import ProductCard from '@/components/site/ProductCard';
import { getCatalog, getContent } from '@/lib/data';
import { waUrl } from '@/lib/wa';

type SP = Promise<{ kategori?: string; q?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const { kategori, q } = await searchParams;
  const [c, catalog] = await Promise.all([getContent(), getCatalog()]);
  const cat = catalog.find((x) => x.slug === kategori);
  const title = cat ? `${cat.title} — ${c.business.name}` : `Semua Produk — ${c.business.name}`;
  const description = cat
    ? `${cat.title}${cat.note ? ': ' + cat.note : ''} Tanya harga & stok langsung via WhatsApp.`
    : `Katalog produk ${c.business.name}: ${catalog.map((x) => x.title).join(', ')}. Tanya harga via WhatsApp.`;
  const canonical = cat ? `/produk?kategori=${cat.slug}` : '/produk';
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { type: 'website', locale: 'id_ID', url: canonical, siteName: c.business.name, title, description },
    ...(q ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function ProdukPage({ searchParams }: { searchParams: SP }) {
  const { kategori, q: rawQ } = await searchParams;
  const q = (rawQ || '').trim().slice(0, 80);
  const [c, catalog] = await Promise.all([getContent(), getCatalog()]);
  const cat = catalog.find((x) => x.slug === kategori);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);

  const groups = (cat ? [cat] : catalog)
    .map((x) => ({
      cat: x,
      items: x.products.filter((p) => {
        if (!words.length) return true;
        const hay = [p.name, p.subtitle, p.variant, p.tag, x.title, x.navLabel, ...p.specs.map((s) => s.value)].join(' ').toLowerCase();
        return words.every((w) => hay.includes(w));
      }),
    }))
    .filter((g) => g.items.length);
  const total = groups.reduce((n, g) => n + g.items.length, 0);

  const pill = (active: boolean) => ({
    fontWeight: '700', fontSize: '15px', padding: '10px 16px', borderRadius: '999px', whiteSpace: 'nowrap' as const, textDecoration: 'none',
    ...(active ? { background: '#13294B', color: '#FFFFFF', border: '2px solid #13294B' } : { background: '#FFFFFF', color: '#13294B', border: '2px solid #B9C4D3' }),
  });
  const qs = (slug?: string) => {
    const p = new URLSearchParams();
    if (slug) p.set('kategori', slug);
    if (q) p.set('q', q);
    const s = p.toString();
    return '/produk' + (s ? '?' + s : '');
  };

  return (
    <div style={{ fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', system-ui, sans-serif", color: '#1B2430', background: '#F4F7FB', minHeight: '100%' }}>
      <SiteHeader content={c} catalog={catalog} activeSlug={cat?.slug} query={q} />

      <main style={{ maxWidth: '1240px', margin: '0 auto', padding: '28px 24px 64px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <nav aria-label="Breadcrumb" style={{ fontSize: '14px', color: '#4A5566' }}>
          <Link href="/" style={{ color: '#4A5566' }}>Beranda</Link> / {cat ? <><Link href="/produk" style={{ color: '#4A5566' }}>Produk</Link> / {cat.navLabel}</> : 'Produk'}
        </nav>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <h1 style={{ margin: 0, fontSize: 'clamp(28px, 3vw, 38px)', color: '#13294B', lineHeight: 1.2 }}>
            {q ? <>Hasil pencarian “{q}”</> : cat ? cat.title : 'Semua Produk'}
          </h1>
          <p style={{ margin: 0, fontSize: '16px', color: '#4A5566' }}>
            {q ? `${total} produk ditemukan${cat ? ' di ' + cat.title : ''}.` : cat ? cat.note : 'Pilih kategori, lihat detail produk, lalu tanya harga langsung ke admin via WhatsApp.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
          <Link href={qs()} style={pill(!cat)}>Semua</Link>
          {catalog.map((x) => <Link key={x.slug} href={qs(x.slug)} style={pill(cat?.slug === x.slug)}>{x.navLabel}</Link>)}
        </div>

        {total === 0 ? (
          <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '40px 24px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center' }}>
            <span style={{ fontSize: '40px' }} aria-hidden="true">🔍</span>
            <h2 style={{ margin: 0, color: '#13294B', fontSize: '22px' }}>Produk belum ditemukan</h2>
            <p style={{ margin: 0, color: '#4A5566', maxWidth: '480px' }}>Coba kata lain, atau tanyakan langsung ke admin — stok kami lebih banyak dari yang tampil di sini.</p>
            <a href={waUrl(c.business.waNumber, 'Halo Indoprima, saya cari ' + (q || 'produk'))} data-cta="produk_list" style={{ background: '#0E7A3F', color: '#FFFFFF', textDecoration: 'none', fontWeight: '700', padding: '13px 20px', borderRadius: '10px' }}>Tanya admin via WhatsApp</a>
          </div>
        ) : (
          groups.map((g) => (
            <section key={g.cat.slug} style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '8px' }}>
              {!cat && (
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '8px' }}>
                  <h2 style={{ margin: 0, fontSize: '22px', color: '#13294B' }}>{g.cat.title} <span style={{ fontSize: '15px', color: '#6B7686', fontWeight: 600 }}>({g.items.length})</span></h2>
                  <Link href={qs(g.cat.slug)} style={{ fontWeight: '700', fontSize: '15px', color: '#0E7A3F' }}>Lihat kategori →</Link>
                </div>
              )}
              {cat?.moreUrl && !q && (
                <Link href={cat.moreUrl} style={{ alignSelf: 'flex-start', fontWeight: '700', fontSize: '15px', color: '#0E7A3F' }}>{cat.moreLabel || 'Lihat detail →'}</Link>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: '14px' }}>
                {g.items.map((p) => <ProductCard key={p.id} p={p} categoryTitle={g.cat.title} waNumber={c.business.waNumber} cta="produk_list" />)}
              </div>
            </section>
          ))
        )}
      </main>

      <SiteFooter content={c} />
    </div>
  );
}
