'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Product } from '@/lib/types';
import { hargaText, waUrl } from '@/lib/wa';
import { track } from '@/lib/track';

const tabBase = { font: 'inherit', fontWeight: '700', fontSize: '15px', padding: '10px 16px', minHeight: '44px', borderRadius: '999px', cursor: 'pointer' } as const;
const tabOn = { background: '#13294B', color: '#FFFFFF', border: '2px solid #13294B' } as const;
const tabOff = { background: '#FFFFFF', color: '#13294B', border: '2px solid #B9C4D3' } as const;

type Props = { products: Product[]; variantOrder: string; categoryTitle: string; waNumber: string };

export default function MotifCatalog({ products, variantOrder, categoryTitle, waNumber }: Props) {
  const [mtab, setMtab] = useState('Semua');
  const present = Array.from(new Set(products.map((p) => p.variant).filter(Boolean)));
  const order = variantOrder.split(',').map((s) => s.trim()).filter(Boolean);
  const tabs = ['Semua', ...order.filter((v) => present.includes(v)), ...present.filter((v) => !order.includes(v))];
  const list = products.filter((x) => mtab === 'Semua' || x.variant === mtab);

  return (
    <>
      {tabs.length > 2 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {tabs.map((t) => (
            <button key={t} type="button" onClick={() => { setMtab(t); track('select_category', { product_category: categoryTitle + ' - ' + (t === 'Semua' ? 'Semua motif' : t), cta_location: 'filter_motif' }); }} style={{ ...tabBase, ...(t === mtab ? tabOn : tabOff) }}>
              {t === 'Semua' ? 'Semua motif' : t}
            </button>
          ))}
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
        {list.map((x) => (
          <div key={x.id} style={{ border: '1px solid #E3E8EF', borderRadius: '16px', overflow: 'hidden', display: 'flex', flexDirection: 'column', background: '#FFFFFF' }}>
            <Link href={'/produk/' + x.slug} aria-label={'Detail ' + x.name}>
              <img src={x.image || '/icon.svg'} alt={categoryTitle + ' motif ' + x.name} loading="lazy" style={{ width: '100%', height: '160px', objectFit: x.imageContain ? 'contain' : 'cover', display: 'block', background: '#E8EEF5' }} />
            </Link>
            <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '4px', flexGrow: '1' }}>
              {x.tag && <span style={{ fontSize: '13px', fontWeight: '700', color: '#9A6200' }}>{x.tag}</span>}
              <Link href={'/produk/' + x.slug} style={{ fontWeight: '800', fontSize: '18px', color: '#13294B', textDecoration: 'none' }}>{x.name}</Link>
              <span style={{ fontSize: '14px', color: '#4A5566' }}>{x.subtitle}</span>
            </div>
            <a href={waUrl(waNumber, hargaText(categoryTitle + ' ' + x.name))} data-cta="katalog_motif" data-product={x.name} data-category={categoryTitle} style={{ margin: '0 16px 16px', textAlign: 'center', border: '2px solid #0E7A3F', color: '#0E7A3F', textDecoration: 'none', fontWeight: '700', fontSize: '15px', padding: '10px', borderRadius: '10px' }}>Tanya Harga</a>
          </div>
        ))}
      </div>
    </>
  );
}
