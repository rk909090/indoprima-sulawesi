import Link from 'next/link';
import SearchForm from '@/components/home/SearchForm';
import type { SiteContent } from '@/lib/content';
import type { CatalogCategory } from '@/lib/types';
import { waUrl } from '@/lib/wa';

/** Header untuk halaman produk: logo, pencarian, tombol WhatsApp dan menu kategori. */
export default function SiteHeader({ content: c, catalog, activeSlug, query }: { content: SiteContent; catalog: CatalogCategory[]; activeSlug?: string; query?: string }) {
  const { business: b, home: h } = c;
  return (
    <>
      <div style={{ background: '#0B1A33', color: '#DCE4EF', fontSize: '14px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '9px 24px', display: 'flex', flexWrap: 'wrap', gap: '6px 24px', justifyContent: 'space-between' }}>
          <span>{h.topbarLeft}</span>
          <span>{h.topbarRight}</span>
        </div>
      </div>
      <header style={{ background: '#FFFFFF' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px 28px' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#13294B', color: '#F5A623', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '19px' }}>{b.logoInitials}</div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontWeight: '800', fontSize: '20px', color: '#13294B', letterSpacing: '0.02em' }}>{b.logoText}</span>
              <span style={{ fontSize: '13px', color: '#4A5566' }}>{b.slogan}</span>
            </div>
          </Link>
          <SearchForm placeholder={h.searchPlaceholder} defaultValue={query} />
          <a href={waUrl(b.waNumber, h.headerCtaWaText)} data-cta="header" style={{ background: '#0E7A3F', color: '#FFFFFF', textDecoration: 'none', fontWeight: '700', fontSize: '15px', padding: '13px 20px', borderRadius: '10px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20l1.2-5.4A8.4 8.4 0 1 1 21 11.5z" /></svg>
            {h.headerCtaLabel}
          </a>
        </div>
        <nav aria-label="Kategori" style={{ background: '#13294B' }}>
          <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 24px', display: 'flex', flexWrap: 'wrap', gap: '0 4px' }}>
            {catalog.map((x) => (
              <Link
                key={x.slug}
                href={`/produk?kategori=${x.slug}`}
                aria-current={x.slug === activeSlug ? 'page' : undefined}
                style={{ color: '#FFFFFF', textDecoration: 'none', fontWeight: '600', fontSize: '15px', padding: '14px 12px', boxShadow: x.slug === activeSlug ? 'inset 0 -3px 0 #F5A623' : undefined }}
              >
                {x.navLabel}
              </Link>
            ))}
          </div>
        </nav>
      </header>
    </>
  );
}
