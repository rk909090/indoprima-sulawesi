import Link from 'next/link';
import type { SiteContent } from '@/lib/content';
import { waUrl } from '@/lib/wa';

const FooterLink = ({ href, label }: { href: string; label: string }) =>
  href.startsWith('/') && !href.startsWith('/#') ? (
    <Link href={href} style={{ color: '#DCE4EF' }}>{label}</Link>
  ) : (
    <a href={href} style={{ color: '#DCE4EF' }}>{label}</a>
  );

/** Footer umum (beranda, semua produk, detail produk) + tombol WhatsApp melayang. */
export default function SiteFooter({ content: c }: { content: SiteContent }) {
  const { business: b, footer: f } = c;
  return (
    <>
      <footer style={{ background: '#0B1A33', color: '#DCE4EF' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '48px 24px 28px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '28px', fontSize: '15px', lineHeight: '1.7' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontWeight: '800', fontSize: '18px', color: '#FFFFFF' }}>{b.logoText}</span>
            <span>{f.tagline}</span>
          </div>
          {[{ t: f.col1Title, l: f.col1Links }, { t: f.col2Title, l: f.col2Links }].map((col, i) =>
            col.l.length ? (
              <div key={i} style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontWeight: '700', color: '#FFFFFF', marginBottom: '6px' }}>{col.t}</span>
                {col.l.map((x, j) => <FooterLink key={j} href={x.href || '/'} label={x.label} />)}
              </div>
            ) : null,
          )}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontWeight: '700', color: '#FFFFFF', marginBottom: '6px' }}>{f.contactTitle}</span>
            {b.phones.length > 0 && <span>WhatsApp: {b.phones.join(' / ')}</span>}
            <span>{b.addressFull}</span>
            <span>{b.hoursShort}</span>
          </div>
        </div>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px 28px', borderTop: '1px solid #23406E', fontSize: '14px' }}>{f.copyright}</div>
      </footer>

      <a href={waUrl(b.waNumber, c.home.floatingWaText)} aria-label="Chat WhatsApp admin" data-cta="floating" style={{ position: 'fixed', right: '24px', bottom: '24px', width: '60px', height: '60px', borderRadius: '999px', background: '#0E7A3F', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(11,26,51,0.3)', zIndex: 50 }}>
        <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20l1.2-5.4A8.4 8.4 0 1 1 21 11.5z" /></svg>
      </a>
    </>
  );
}
