import Link from 'next/link';
import type { Product } from '@/lib/types';
import { hargaText, waUrl } from '@/lib/wa';

export default function ProductCard({ p, categoryTitle, waNumber, cta }: { p: Product; categoryTitle: string; waNumber: string; cta: string }) {
  return (
    <div style={{ background: '#FFFFFF', border: '1px solid #E3E8EF', borderRadius: '16px', overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <Link href={'/produk/' + p.slug} aria-label={'Detail ' + p.name} style={{ display: 'block' }}>
        <img
          src={p.image || '/icon.svg'}
          alt={p.name + ' — ' + categoryTitle}
          loading="lazy"
          style={{ width: '100%', aspectRatio: '1 / 1', display: 'block', background: '#FFFFFF', ...(p.imageContain ? { objectFit: 'contain', padding: '12px', boxSizing: 'border-box' } : { objectFit: 'cover' }) }}
        />
      </Link>
      {p.badge && <span style={{ position: 'absolute', top: '10px', left: '10px', background: '#F5A623', color: '#0B1A33', fontWeight: '800', fontSize: '12px', padding: '4px 10px', borderRadius: '999px' }}>{p.badge}</span>}
      <div style={{ padding: '12px 14px 14px', display: 'flex', flexDirection: 'column', gap: '3px', flexGrow: '1', borderTop: '1px solid #EEF2F7' }}>
        <span style={{ fontSize: '12px', fontWeight: '700', color: '#9A6200', letterSpacing: '0.02em' }}>{categoryTitle}</span>
        <Link href={'/produk/' + p.slug} style={{ fontWeight: '800', fontSize: '16px', color: '#13294B', lineHeight: '1.3', textDecoration: 'none' }}>{p.name}</Link>
        <span style={{ fontSize: '13.5px', color: '#4A5566', lineHeight: '1.4' }}>{p.subtitle}</span>
        <div style={{ marginTop: 'auto', paddingTop: '10px', display: 'flex', gap: '8px' }}>
          <Link href={'/produk/' + p.slug} style={{ flex: '1', textAlign: 'center', border: '2px solid #13294B', color: '#13294B', textDecoration: 'none', fontWeight: '700', fontSize: '14px', padding: '8px', borderRadius: '10px' }}>Detail</Link>
          <a href={waUrl(waNumber, hargaText(p.name + ' (' + categoryTitle + ')'))} data-cta={cta} data-product={p.name} data-category={categoryTitle} style={{ flex: '1', textAlign: 'center', background: '#0E7A3F', color: '#FFFFFF', textDecoration: 'none', fontWeight: '700', fontSize: '14px', padding: '10px 8px', borderRadius: '10px' }}>Tanya Harga</a>
        </div>
      </div>
    </div>
  );
}
