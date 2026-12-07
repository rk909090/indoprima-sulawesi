'use client';

import { track } from '@/lib/track';
import { useCatalog } from './CatalogContext';

export default function NavLinks({ cats }: { cats: { slug: string; navLabel: string; title: string }[] }) {
  const { setCat } = useCatalog();
  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 24px', display: 'flex', flexWrap: 'wrap', gap: '0 4px' }}>
      {cats.map((c) => (
        <a
          key={c.slug}
          href="#katalog"
          onClick={() => {
            setCat(c.slug);
            track('select_category', { product_category: c.title, cta_location: 'menu_header' });
          }}
          style={{ color: '#FFFFFF', textDecoration: 'none', fontWeight: '600', fontSize: '15px', padding: '14px 12px' }}
        >
          {c.navLabel}
        </a>
      ))}
    </div>
  );
}
