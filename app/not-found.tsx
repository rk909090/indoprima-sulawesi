import Link from 'next/link';

export default function NotFound() {
  return (
    <main style={{ fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', system-ui, sans-serif", minHeight: '70vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '14px', padding: '40px 24px', textAlign: 'center', color: '#1B2430' }}>
      <span style={{ fontSize: '56px', fontWeight: 800, color: '#F5A623' }}>404</span>
      <h1 style={{ margin: 0, color: '#13294B' }}>Halaman tidak ditemukan</h1>
      <p style={{ margin: 0, color: '#4A5566', maxWidth: '460px' }}>Produk atau halaman ini mungkin sudah dipindah. Silakan lihat katalog kami.</p>
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link href="/produk" style={{ background: '#13294B', color: '#fff', textDecoration: 'none', fontWeight: 700, padding: '12px 20px', borderRadius: '10px' }}>Lihat semua produk</Link>
        <Link href="/" style={{ border: '2px solid #13294B', color: '#13294B', textDecoration: 'none', fontWeight: 700, padding: '10px 20px', borderRadius: '10px' }}>Ke beranda</Link>
      </div>
    </main>
  );
}
